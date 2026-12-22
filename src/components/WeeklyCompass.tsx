import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useWorkspace } from "../data/workspace";
import { useAnimatedValue } from "../demo/motion";
import { dateKey, recentLogs } from "../lib/workspaceInsights";
export default function WeeklyCompass() {
  const s = useWorkspace();
  const days = recentLogs(s.logs, 7).length;
  const displayed = useAnimatedValue((days * 100) / 7);
  return (
    <section className="weekly-compass">
      <div className="compass-heading">
        <p className="eyebrow">YOUR WEEK, GENTLY</p>
        <Link to="/analytics" aria-label="Open your weekly insights">
          <ArrowUpRight size={20} />
        </Link>
      </div>
      <div className="compass-circle">
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="67" />
          <circle
            className="compass-fill"
            cx="80"
            cy="80"
            r="67"
            pathLength="100"
            strokeDasharray={`${displayed} 100`}
          />
        </svg>
        <div>
          <strong>
            {days}
            <small>/7</small>
          </strong>
          <span>days checked in</span>
        </div>
      </div>
      <div className="compass-days">
        {Array.from({ length: 7 }, (_, i) => {
          const date = dateKey(i - 6);
          const recorded = s.logs.some((l) => l.date === date);
          return (
            <Link
              className={recorded ? "recorded" : ""}
              key={date}
              to={`/daily-log?date=${date}`}
              aria-label={`${date}: ${recorded ? "checked in" : "not logged"}`}
            >
              <small>
                {new Date(date + "T12:00:00").toLocaleDateString("en", {
                  weekday: "narrow",
                })}
              </small>
              <span>{recorded ? "✓" : "·"}</span>
            </Link>
          );
        })}
      </div>
      <p>
        {days
          ? "Little moments of attention, all your own."
          : "One observation is a lovely place to begin."}
      </p>
    </section>
  );
}
