import { useState } from "react";
import { Link } from "react-router-dom";
import {
  useAccount,
  accountRequest,
  loadAccount,
  type Rule,
} from "../data/accountStore";
import { PageHeading, Modal } from "../demo/ui";
export default function AccountAnalysisPage() {
  const s = useAccount();
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [remove, setRemove] = useState<string | null>(null);
  const [image, setImage] = useState("");
  async function save() {
    setPending(true);
    setError("");
    setSuccess("");
    try {
      let data: string | undefined;
      if (file) {
        if (
          file.size > 2 * 1024 * 1024 ||
          !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        )
          throw new Error("Choose a JPEG, PNG or WebP photo under 2 MB.");
        data = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result).split(",")[1]);
          r.onerror = () => reject(new Error("Unable to read the photo."));
          r.readAsDataURL(file);
        });
      }
      await accountRequest("analyses", {
        method: "POST",
        body: JSON.stringify({
          notes,
          consent,
          ...(data ? { image: data, mime: file!.type } : {}),
        }),
      });
      await loadAccount(s.owner!);
      setNotes("");
      setFile(null);
      setConsent(false);
      setSuccess("Your reflection and care guidance have been saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save your record.");
    } finally {
      setPending(false);
    }
  }
  async function deleteRecord() {
    if (!remove) return;
    setPending(true);
    setError("");
    try {
      await accountRequest(`analyses/${remove}`, { method: "DELETE" });
      await loadAccount(s.owner!);
      setRemove(null);
      setImage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete.");
    } finally {
      setPending(false);
    }
  }
  async function view(id: string) {
    setError("");
    try {
      const result = await accountRequest<{ signedUrl: string }>(
        `analyses/${id}/image`,
      );
      setImage(result.signedUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to open photo.");
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="A CLOSER LOOK AT YOUR ROUTINE"
        title="Reflect. Record. Find your next step."
        description="Personal guidance from your profile and habits, with optional private progress photos."
      />
      <section className="soft-panel">
        <h2>Transparent, rule-based guidance</h2>
        <p>
          SkinAlyze does not diagnose skin conditions or evaluate facial images.
          No clinical scores are generated. Photos are stored only for your own
          progress reference. See a qualified professional about concerning
          changes.
        </p>
        <Link to="/privacy">How your information is used</Link>
      </section>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="success">
          {success}
        </p>
      )}
      <form
        className="panel form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <h2>A personal skin reflection</h2>
        <label>
          What have you noticed?
          <textarea
            required
            maxLength={1500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How does your skin feel? What changed in your routine?"
          />
        </label>
        <label>
          Optional private progress photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            key={file?.name || "empty"}
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFile(f || null);
              setError("");
            }}
          />
        </label>
        {file && (
          <p>
            {file.name}{" "}
            <button
              className="text-link"
              type="button"
              onClick={() => setFile(null)}
            >
              Remove selected photo
            </button>
          </p>
        )}
        <small>
          JPEG, PNG or WebP · Up to 2 MB · 20 stored photos maximum. Images are
          resized and metadata is removed.
        </small>
        <label className="consent-control">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          I consent to processing these observations and storing this optional
          photo privately to track my progress. I understand that it is not
          evaluated for diagnosis.
        </label>
        <button disabled={pending} className="button primary">
          {pending ? "Saving…" : "Save reflection & generate guidance"}
        </button>
      </form>
      <section className="panel">
        <h2>Your progress and guidance history</h2>
        {s.photos.length ? (
          s.photos.map((a) => (
            <article className="insight-disclosure" key={a.id}>
              <h3>{new Date(a.date).toLocaleString()}</h3>
              <p>{a.notes}</p>
              <details>
                <summary>View rule-based care guidance</summary>
                <RuleCards items={a.summary} />
              </details>
              <div className="dialog-actions">
                {a.imagePath && (
                  <button
                    className="button secondary"
                    disabled={pending}
                    onClick={() => void view(a.id)}
                  >
                    View private photo
                  </button>
                )}
                <button
                  className="button danger"
                  disabled={pending}
                  onClick={() => setRemove(a.id)}
                >
                  Delete record{a.imagePath ? " & photo" : ""}
                </button>
              </div>
            </article>
          ))
        ) : (
          <p className="empty-text">
            Your saved reflections and optional photos will appear here.
          </p>
        )}
      </section>
      {image && (
        <Modal title="Your private progress photo" onClose={() => setImage("")}>
          <img
            className="account-photo"
            src={image}
            alt="Your private progress reference"
          />
          <p>
            This link expires in one minute. Save a copy to your device before
            deleting this record.
          </p>
        </Modal>
      )}
      {remove && (
        <Modal
          title="Permanently delete this record?"
          onClose={() => setRemove(null)}
        >
          <p>
            This removes the stored photo, observations and associated care
            guidance. This cannot be undone.
          </p>
          <button
            className="button danger"
            disabled={pending}
            onClick={() => void deleteRecord()}
          >
            Delete permanently
          </button>
        </Modal>
      )}
    </>
  );
}
export function RuleCards({ items }: { items: Rule[] }) {
  return (
    <div className="form-stack">
      {items.map((item) => (
        <article key={item.id}>
          <h3>{item.title}</h3>
          <p className="muted">{item.reason}</p>
          <p>{item.action}</p>
        </article>
      ))}
    </div>
  );
}
