import { z } from "zod";
const text = (max = 200) => z.string().trim().max(max);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(
    (v) =>
      !Number.isNaN(Date.parse(v)) &&
      new Date(v).toISOString().slice(0, 10) === v,
    "Invalid date",
  );
export const id = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);
export const schemas = {
  profile: z
    .object({
      name: text(60).min(1),
      skinType: z.enum([
        "Combination",
        "Dry",
        "Oily",
        "Normal",
        "Sensitive",
        "",
      ]),
      concerns: z
        .array(
          z.enum([
            "Hydration",
            "Uneven texture",
            "Breakouts",
            "Dullness",
            "Sensitivity",
            "Fine lines",
          ]),
        )
        .max(6),
    })
    .strict(),
  preferences: z
    .object({
      key: text(80).min(1),
      value: z.union([text(300), z.number().finite()]),
    })
    .strict(),
  assessment: z
    .object({
      draft: z
        .object({
          step: z.number().int().min(0).max(2),
          skinType: text(30),
          concerns: z.array(text(80)).max(6),
        })
        .strict()
        .nullable(),
    })
    .strict(),
  products: z
    .object({
      id,
      name: text(100).min(1),
      brand: text(80),
      category: z.enum([
        "Cleanser",
        "Serum",
        "Moisturizer",
        "Sunscreen",
        "Toner",
        "Treatment",
        "Other",
      ]),
      ingredients: text(200),
      frequency: text(80).optional(),
      notes: text(1000).optional(),
      startedDate: z.union([date, z.literal("")]).optional(),
      active: z.boolean(),
    })
    .strict(),
  logs: z
    .object({
      date: date.refine(
        (v) => v <= new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        "Future dates are not allowed",
      ),
      condition: z.enum(["Clear", "Balanced", "Sensitive", "Breakout"]),
      water: z.number().min(0).max(15),
      sleep: z.number().min(0).max(24),
      stress: z.enum(["Low", "Moderate", "High"]),
      diet: z.enum(["Balanced", "Excellent", "Okay", "Needs attention"]),
      notes: text(1500),
    })
    .strict(),
  goals: z
    .object({
      id,
      name: text(100).min(1),
      current: z.number().int().min(0).max(10000),
      target: z.number().int().min(1).max(10000),
    })
    .strict()
    .refine((v) => v.current <= v.target, "Progress cannot exceed the target"),
  routine: z
    .object({
      productId: id,
      period: z.enum(["Morning", "Evening"]),
      date,
      completed: z.boolean(),
    })
    .strict(),
  saved: z.object({ id, saved: z.boolean() }).strict(),
  notifications: z
    .object({ id: z.string().uuid(), read: z.boolean() })
    .strict(),
  analyses: z
    .object({
      notes: text(1500),
      consent: z.literal(true),
      image: z.string().max(2800000).optional(),
      mime: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
    })
    .strict(),
  advice: z.object({ question: text(500).min(1) }).strict(),
};
