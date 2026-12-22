import { Link } from "react-router-dom";
import { useDemo } from "../demo/store";
import { recentLogs } from "../lib/workspaceInsights";

export default function PreviewGuidance() {
  const s = useDemo();
  const logs = recentLogs(s.logs, 7);
  const average = (field: "sleep" | "water") =>
    logs.length
      ? (logs.reduce((sum, log) => sum + log[field], 0) / logs.length).toFixed(
          1,
        )
      : null;
  const sleep = average("sleep");
  const water = average("water");
  const highStress = logs.filter((l) => l.stress === "High").length;
  return (
    <section className="panel personal-guidance">
      <p className="eyebrow">FROM YOUR SAMPLE WORKSPACE</p>
      <h2>A little direction for {s.name.split(" ")[0]}</h2>
      <p>
        Your {s.skinType.toLowerCase()} profile focuses on{" "}
        {s.concerns.join(" and ").toLowerCase() || "everyday care"}. These
        prompts update with your saved records; they are not clinical findings.
      </p>
      <div className="three-col">
        <div>
          <h3>Your weekly rhythm</h3>
          <p>
            {logs.length} of 7 days checked in.{" "}
            {sleep
              ? `Average recorded sleep: ${sleep} hours.`
              : "Add a sleep observation to start this comparison."}
          </p>
          <Link to="/daily-log" className="text-link">
            Review your journal
          </Link>
        </div>
        <div>
          <h3>Hydration observations</h3>
          <p>
            {water
              ? `Your seven-day average is ${water} glasses. Compare your recorded habits with how your skin felt; this does not establish a cause.`
              : "Log your water intake to build a personal history."}
          </p>
          <Link to="/analytics" className="text-link">
            Explore your trends
          </Link>
        </div>
        <div>
          <h3>Room for gentle care</h3>
          <p>
            {highStress
              ? `${highStress} high-stress day${highStress === 1 ? "" : "s"} recorded this week. Keep your ritual manageable on busy days.`
              : "No high-stress days recorded this week. Keep noting what feels sustainable."}{" "}
            Your shelf has {s.products.filter((p) => p.active).length} active
            products.
          </p>
          <Link to="/products" className="text-link">
            Review your routine
          </Link>
        </div>
      </div>
    </section>
  );
}
