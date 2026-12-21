import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { HttpError, checked } from "./errors.js";
import type { Context } from "./auth.js";
import { recommendations } from "./recommendations.js";
export function adminClient() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    throw new HttpError(
      503,
      "Image storage and account deletion are not configured yet.",
    );
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export async function validatedImage(image: string, mime?: string) {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image))
    throw new HttpError(400, "Invalid image encoding.");
  const bytes = Buffer.from(image, "base64");
  if (bytes.length > 2 * 1024 * 1024 || bytes.length < 12)
    throw new HttpError(400, "Choose a JPEG, PNG or WebP photo under 2 MB.");
  const type = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
    ? "image/jpeg"
    : bytes
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      ? "image/png"
      : bytes.toString("ascii", 0, 4) === "RIFF" &&
          bytes.toString("ascii", 8, 12) === "WEBP"
        ? "image/webp"
        : null;
  if (!type || type !== mime)
    throw new HttpError(400, "The image content does not match its file type.");
  try {
    // Full decode, dimension bound and re-encode remove EXIF/location and arbitrary metadata.
    const output = await sharp(bytes, {
      limitInputPixels: 16_000_000,
      animated: false,
    })
      .rotate()
      .resize({
        width: 1200,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();
    if (output.length > 1048576) throw new Error("Too large");
    return output;
  } catch {
    throw new HttpError(
      400,
      "This photo could not be processed. Choose a smaller, valid image.",
    );
  }
}
export async function createAnalysis(
  context: Context,
  data: { notes: string; consent: true; image?: string; mime?: string },
) {
  checked(
    await context.db.rpc("consume_request", { request_bucket: "analysis" }),
  );
  const summary = await recommendations(context);
  const image = data.image ? await validatedImage(data.image, data.mime) : null;
  const admin = image ? adminClient() : null;
  const id = crypto.randomUUID();
  const path = image ? `${context.user.id}/${id}.webp` : null;
  checked(
    await (admin || adminClient())
      .from("analyses")
      .insert({
        user_id: context.user.id,
        id,
        notes: data.notes,
        summary,
        image_path: path,
      }),
  );
  try {
    if (image && admin && path)
      checked(
        await admin.storage
          .from("skin-images")
          .upload(path, image, { contentType: "image/webp", upsert: false }),
      );
  } catch (error) {
    await (admin || adminClient())
      .from("analyses")
      .delete()
      .eq("user_id", context.user.id)
      .eq("id", id);
    throw error;
  }
  return { id, summary };
}
export async function deleteAnalysis(context: Context, id: string) {
  const row = checked(
    await context.db
      .from("analyses")
      .select("image_path")
      .eq("user_id", context.user.id)
      .eq("id", id)
      .maybeSingle(),
  );
  if (!row) throw new HttpError(404, "Record not found.");
  if (row.image_path)
    checked(
      await adminClient().storage.from("skin-images").remove([row.image_path]),
    );
  checked(
    await adminClient()
      .from("analyses")
      .delete()
      .eq("user_id", context.user.id)
      .eq("id", id),
  );
}
export async function signedImage(context: Context, id: string) {
  const row = checked(
    await context.db
      .from("analyses")
      .select("image_path")
      .eq("user_id", context.user.id)
      .eq("id", id)
      .maybeSingle(),
  );
  if (!row?.image_path) throw new HttpError(404, "Photo not found.");
  return checked(
    await adminClient()
      .storage.from("skin-images")
      .createSignedUrl(row.image_path, 60),
  );
}
export async function deleteAccount(context: Context) {
  const lastSignIn = context.user.last_sign_in_at;
  if (!lastSignIn || Date.now() - Date.parse(lastSignIn) > 10 * 60 * 1000)
    throw new HttpError(
      403,
      "Sign out and sign in again before deleting your account.",
    );
  const admin = adminClient();
  // Use the folder as well as DB references to remove leftovers from interrupted uploads.
  const objects =
    checked(
      await admin.storage
        .from("skin-images")
        .list(context.user.id, { limit: 1000 }),
    ) || [];
  if (objects.length)
    checked(
      await admin.storage
        .from("skin-images")
        .remove(objects.map((o) => `${context.user.id}/${o.name}`)),
    );
  const deleted = await admin.auth.admin.deleteUser(context.user.id);
  if (deleted.error)
    throw new HttpError(
      503,
      "Your account could not be deleted. Please try again.",
    );
}
