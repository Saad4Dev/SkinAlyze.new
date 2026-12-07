const descriptions: Record<string, string> = {
  "/": "Your personal skincare workspace: explore daily rituals, a skin journal, products, goals, and clearly labelled simulated analysis.",
  "/login":
    "Discover SkinAlyze: a thoughtful skincare workspace with routines, journals, and an interactive skin analysis demo. No account required.",
  "/register":
    "Make SkinAlyze your own with a local demo profile. Explore skincare routines, journals, and simulated reports without creating an online account.",
  "/analysis":
    "Explore the SkinAlyze face map, try a private photo upload, and discover an illustrative skin report. All analysis is simulated; photos stay on your device.",
  "/daily-log":
    "Keep a daily skin journal with sleep, hydration, routine notes, and how your skin feels. Your demo entries stay in your browser.",
  "/products":
    "Organise your skincare essentials, record ingredients and usage notes, and build a simple daily ritual with the SkinAlyze product shelf.",
  "/analytics":
    "Explore your journal history and everyday habits through interactive charts. Skin scores are illustrative and are not medical assessments.",
  "/goals":
    "Build thoughtful skincare habits with personal goals, progress check-ins, and a pace that feels right for you.",
  "/recommendations":
    "Explore a four-week demo routine, skincare essentials, and a personal care edit inspired by your profile. Guidance is illustrative, not a medical consultation.",
  "/profile":
    "Manage your skin profile, preferences, and locally saved demo activity. Export your data or reset your SkinAlyze workspace.",
};
export function updatePageMetadata(path: string) {
  const description = descriptions[path] || descriptions["/profile"];
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute("href", `https://skinalyzenew.vercel.app${path}`);
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", description);
}
