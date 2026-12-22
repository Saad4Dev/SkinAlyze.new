import type { Analysis, Goal, Log, Product } from "./store";

export function sampleDate(offset = 0, base = new Date()) {
  const date = new Date(base);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export const conditionScore = (condition: string) =>
  ({ Clear: 92, Balanced: 80, Sensitive: 65, Breakout: 55 })[condition] ?? 80;

// A deterministic story, not random measurements: Saad gradually builds steadier habits.
// Generated only as the guest store's initial state; persistence keeps visitor edits intact.
export function createSampleWorkspace(base = new Date()) {
  const logs: Log[] = Array.from({ length: 60 }, (_, ago) => {
    const recent = ago < 30;
    const sleep = (recent ? 7 : 6) + [0, 0.5, 1, -0.5, 0.5, 1, 0][ago % 7];
    const water = (recent ? 7 : 5) + [1, 0, 2, -1, 1, 0, 1][ago % 7];
    const stress =
      ago % 9 === 3 ? "High" : recent && ago % 3 !== 1 ? "Low" : "Moderate";
    const condition =
      stress === "High"
        ? "Sensitive"
        : sleep >= 7.5 && water >= 7
          ? "Clear"
          : ago % 11 === 6
            ? "Breakout"
            : "Balanced";
    const habits =
      ago === 0
        ? ["Morning cleanse", "Moisturizer", "Evening cleanse"]
        : ago % 8 === 5
          ? ["Morning cleanse", "Moisturizer"]
          : [
              "Morning cleanse",
              "Moisturizer",
              "Morning SPF",
              "Evening cleanse",
            ];
    return {
      date: sampleDate(-ago, base),
      condition,
      sleep,
      water,
      stress,
      mood:
        stress === "High"
          ? "Tired"
          : condition === "Clear"
            ? "Upbeat"
            : "Content",
      habits,
      diet: ago % 6 === 2 ? "Okay" : recent ? "Excellent" : "Balanced",
      notes: [
        "A calm start with a gentle cleanse. Cheeks felt comfortable after moisturising.",
        "Busy afternoon; took a water break and kept the evening routine simple.",
        "A longer walk and an early night. Remembered morning sunscreen.",
        "A stretched day and shorter sleep. Keeping a note of how my skin feels.",
        "Reviewed my product shelf and stayed with the familiar essentials.",
        "A quiet evening reset. Skipped extra steps and made time for rest.",
        "Weekly reflection: small, repeatable habits feel easier to maintain.",
      ][ago % 7],
    };
  });
  const definitions = [
    [
      "p1",
      "Hydrating Facial Cleanser",
      "CeraVe",
      "Cleanser",
      "Ceramides, hyaluronic acid",
      "Both",
      true,
      59,
    ],
    [
      "p2",
      "Niacinamide 10% + Zinc 1%",
      "The Ordinary",
      "Serum",
      "Niacinamide, zinc",
      "Evening",
      true,
      24,
    ],
    [
      "p3",
      "Daily Facial Moisturizer",
      "Cetaphil",
      "Moisturizer",
      "Glycerin, vitamin E",
      "Both",
      true,
      55,
    ],
    [
      "p4",
      "Anthelios SPF 50",
      "La Roche-Posay",
      "Sunscreen",
      "Broad spectrum UV filters",
      "Morning",
      true,
      50,
    ],
    [
      "p5",
      "Soothing Milky Toner",
      "Byoma",
      "Toner",
      "Glycerin, panthenol",
      "Evening",
      true,
      18,
    ],
    [
      "p6",
      "Squalane Cleanser",
      "The Ordinary",
      "Cleanser",
      "Squalane, glycerin",
      "Evening",
      false,
      42,
    ],
    [
      "p7",
      "Advanced Snail 96 Essence",
      "COSRX",
      "Serum",
      "Snail secretion filtrate, hyaluronic acid",
      "Evening",
      false,
      35,
    ],
  ] as const;
  const preferences: Record<string, string | number> = {
    "care-week": 3,
    "care-period": "Morning",
  };
  const products: Product[] = definitions.map(
    ([id, name, brand, category, ingredients, time, active, age]) => {
      preferences[`routine-time-${id}`] = time;
      return {
        id,
        name,
        brand,
        category,
        ingredients,
        active,
        startedDate: sampleDate(-age, base),
        frequency: time === "Both" ? "Morning and evening" : time,
        notes: active
          ? "Sample shelf entry. Follow the actual product label; category artwork is illustrative."
          : "Paused while keeping the core routine simple.",
      };
    },
  );
  logs.forEach((log) => {
    log.productIds = products
      .filter(
        (p) =>
          p.startedDate! <= log.date &&
          (p.active
            ? p.category === "Sunscreen"
              ? log.habits?.includes("Morning SPF")
              : p.category === "Serum" || p.category === "Toner"
                ? log.habits?.includes("Evening cleanse")
                : true
            : log.date < sampleDate(-14, base)),
      )
      .map((p) => p.id);
  });
  const routine = {
    Morningp1: true,
    Morningp3: true,
    Morningp4: false,
    Eveningp1: true,
    Eveningp2: false,
    Eveningp3: false,
    Eveningp5: false,
  };
  const routineHistory = Object.fromEntries(
    logs.map((log, i) => [
      log.date,
      i === 0
        ? Object.values(routine).filter(Boolean).length
        : log.habits?.length || 0,
    ]),
  );
  const goals: Goal[] = [
    {
      id: "g1",
      name: "Keep a 90-day journal",
      current: logs.length,
      target: 90,
    },
    {
      id: "g2",
      name: "30 days of gentle daily care",
      current: Math.min(
        30,
        Object.values(routineHistory).filter(Boolean).length,
      ),
      target: 30,
    },
    {
      id: "g3",
      name: "Record 40 well-hydrated days",
      current: logs.filter((l) => l.water >= 8).length,
      target: 40,
    },
    {
      id: "g4",
      name: "Make time for 30 restful nights",
      current: Math.min(30, logs.filter((l) => l.sleep >= 7.5).length),
      target: 30,
    },
  ];
  const analyses: Analysis[] = [0, 7, 14, 28, 42, 56].map((ago) => ({
    id: `sample-assessment-${ago}`,
    date: `${sampleDate(-ago, base)}T09:00:00`,
    score: conditionScore(logs[ago].condition),
    source: "Self-reported sample check-in",
    skinType: "Combination",
    concerns: ["Hydration", "Uneven texture"],
  }));
  return {
    preferences,
    assessmentDraft: null,
    name: "Saad Shaikh",
    email: "",
    skinType: "Combination",
    concerns: ["Hydration", "Uneven texture"],
    products,
    logs,
    goals,
    analyses,
    routine,
    routineDate: sampleDate(0, base),
    routineHistory,
    saved: ["barrier", "slow"],
  };
}
