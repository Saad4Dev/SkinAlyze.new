import type { Page } from "@playwright/test";

/** An existing visitor with an unused journal, explicit products and no saved notes.
 * Keep CRUD/empty-state scenarios independent of the first-visit sample campaign.
 * preview-showcase.spec.ts separately verifies the populated first-visit/reset state.
 */
export async function seedUnusedGuestWorkspace(page: Page) {
  await page.evaluate(() => {
    localStorage.setItem(
      "skinalyze-demo-v1",
      JSON.stringify({
        version: 2,
        state: {
          name: "Saad Shaikh",
          email: "",
          skinType: "Combination",
          concerns: ["Hydration", "Uneven texture"],
          preferences: {},
          assessmentDraft: null,
          products: [
            {
              id: "p1",
              name: "Hydrating Facial Cleanser",
              brand: "CeraVe",
              category: "Cleanser",
              ingredients: "Ceramides, hyaluronic acid",
              active: true,
            },
            {
              id: "p2",
              name: "Niacinamide 10% + Zinc 1%",
              brand: "The Ordinary",
              category: "Serum",
              ingredients: "Niacinamide, zinc",
              active: true,
            },
            {
              id: "p3",
              name: "Daily Facial Moisturizer",
              brand: "Cetaphil",
              category: "Moisturizer",
              ingredients: "Glycerin, vitamin E",
              active: true,
            },
            {
              id: "p4",
              name: "Anthelios SPF 50",
              brand: "La Roche-Posay",
              category: "Sunscreen",
              ingredients: "Broad spectrum UV filters",
              active: true,
            },
          ],
          goals: [
            {
              id: "g1",
              name: "Build a consistent routine",
              current: 5,
              target: 7,
            },
            {
              id: "g2",
              name: "Make time for daily check-ins",
              current: 3,
              target: 7,
            },
          ],
          logs: [],
          analyses: [],
          routine: {},
          routineHistory: {},
          routineDate: "",
          saved: [],
        },
      }),
    );
  });
  await page.reload();
}
