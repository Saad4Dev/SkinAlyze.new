export const SAMPLE_SCORE = 84;

export const skinMetrics = [
  {
    label: "Hydration",
    score: 78,
    meaning:
      "The appearance and feel of moisture, including tightness or visible dry patches.",
    next: "Log how your skin feels after cleansing and after moisturising.",
  },
  {
    label: "Texture",
    score: 86,
    meaning:
      "Visible surface variation such as fine lines, bumps or rough areas.",
    next: "Note which areas feel rough and whether a change in routine coincides with it.",
  },
  {
    label: "Oiliness",
    score: 81,
    meaning:
      "Where shine is visible, especially across the forehead, nose and chin.",
    next: "Check in at roughly the same time of day to compare how shine changes.",
  },
  {
    label: "Pores",
    score: 88,
    meaning:
      "How visible pores appear, which can vary with lighting and viewing distance.",
    next: "Keep lighting and distance consistent if you compare your own photos.",
  },
  {
    label: "Redness",
    score: 84,
    meaning:
      "Areas of visible colour variation. This can appear differently across skin tones.",
    next: "Note when the change appeared and any recent additions to your routine.",
  },
  {
    label: "Pigmentation",
    score: 87,
    meaning:
      "Visible variation in skin tone, including lighter or darker areas.",
    next: "Keep observations in your journal and use consistent lighting for comparisons.",
  },
] as const;

export type SkinMetric = (typeof skinMetrics)[number];

export function profileFocus(concerns: string[]) {
  if (concerns.includes("Hydration")) return skinMetrics[0];
  if (concerns.includes("Uneven texture")) return skinMetrics[1];
  if (concerns.includes("Sensitivity")) return skinMetrics[4];
  if (concerns.includes("Dullness")) return skinMetrics[5];
  return skinMetrics[0];
}
