export const faceRegions = [
  {
    id: "hydration",
    label: "Hydration",
    zone: "Cheek",
    guide: "Notice how the cheeks feel after cleansing.",
    next: "Log whether your cheeks feel comfortable or tight after washing. Repeat at a similar time to compare.",
    x: 34,
    y: 55,
    score: 78,
    caption: "A little extra comfort",
    description:
      "This sample cheek marker introduces the hydration part of a report. Explore a gentle moisturising step and note how your skin feels.",
  },
  {
    id: "texture",
    label: "Texture",
    zone: "Forehead",
    guide: "Look for visible surface variation.",
    next: "Use similar lighting when comparing texture. Side lighting can make normal surface detail look more pronounced.",
    x: 51,
    y: 32,
    score: 86,
    caption: "Embrace your natural texture",
    description:
      "Pores and texture are a natural part of skin. Use your journal to notice how your skin feels as your routine changes.",
  },
  {
    id: "balance",
    label: "Balance",
    zone: "Centre & cheeks",
    guide: "Compare shine across different areas.",
    next: "Compare how your forehead, nose and cheeks feel at the same time of day. Different areas can feel dry or shiny.",
    x: 65,
    y: 54,
    score: 88,
    caption: "Keep your ritual gentle",
    description:
      "Explore how your T-zone and cheeks feel at different points in your routine.",
  },
] as const;

export type FaceRegionId = (typeof faceRegions)[number]["id"];
