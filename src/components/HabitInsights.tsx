import { Link } from "react-router-dom";
import { ArrowUpRight, Droplets, Moon, CalendarDays } from "lucide-react";
import { useWorkspace, today } from "../data/workspace";
import { recentLogs } from "../lib/workspaceInsights";
import { AnimatedNumber, useAnimatedValue } from "../demo/motion";
function Sparkline({
  values,
  label,
}: {
  values: { date: string; value: number }[];
  label: string;
}) {
  if (!values.length)
    return (
      <div className="spark-empty">Your first observation starts the line.</div>
    );
  const max = Math.max(1, ...values.map((p) => p.value)),
    start = Date.parse(values[0].date),
    end = Date.parse(values[values.length - 1].date);
  const points = values.map(
    (p) =>
      `${values.length === 1 ? 90 : 8 + ((Date.parse(p.date) - start) / Math.max(1, end - start)) * 164},${52 - (p.value / max) * 40}`,
  );
  return (
    <svg
      className="habit-sparkline"
      viewBox="0 0 180 64"
      role="img"
      aria-label={label}
    >
      <path d={`M8 56H172`} stroke="currentColor" opacity=".15" />
      {values.length > 1 && (
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {values.map((p, i) => (
        <circle
          key={p.date}
          cx={points[i].split(",")[0]}
          cy={points[i].split(",")[1]}
          r="3"
          fill="currentColor"
        >
          <title>
            {p.date}: {p.value}
          </title>
        </circle>
      ))}
    </svg>
  );
}
export default function HabitInsights() {
  const s = useWorkspace(),
    logs = recentLogs(s.logs, 7),
    todayLog = logs.find((l) => l.date === today());
  const coverage = useAnimatedValue((logs.length * 100) / 7);
  const avgSleep = logs.length
    ? (logs.reduce((n, l) => n + l.sleep, 0) / logs.length).toFixed(1)
    : null;
  return (
    <div className="habit-insights">
      <Link className="habit-tile hydration-tile" to="/daily-log">
        <div className="habit-top">
          <span>
            <Droplets size={17} />
            Water today
          </span>
          <ArrowUpRight size={17} />
        </div>
        <div className="habit-middle">
          <strong>
            {todayLog ? (
              <>
                <AnimatedNumber value={todayLog.water} />
                <small>glasses</small>
              </>
            ) : (
              "Not logged"
            )}
          </strong>
          <Sparkline
            values={logs.map((l) => ({ date: l.date, value: l.water }))}
            label="Water intake from saved entries in the last seven days"
          />
        </div>
        <p>
          {todayLog
            ? "Your reported intake today"
            : "A little pause to notice your day."}
          <span>7-day observations</span>
        </p>
      </Link>
      <Link className="habit-tile rest-tile" to="/analytics">
        <div className="habit-top">
          <span>
            <Moon size={17} />
            Rest & rhythm
          </span>
          <ArrowUpRight size={17} />
        </div>
        <div className="habit-middle">
          <strong>
            {avgSleep ?? "—"}
            <small>hours on average</small>
          </strong>
          <Sparkline
            values={logs.map((l) => ({ date: l.date, value: l.sleep }))}
            label="Sleep hours from saved entries in the last seven days"
          />
        </div>
        <p>
          Average of logged days<span>No estimates for missing days</span>
        </p>
      </Link>
      <Link className="habit-tile consistency-tile" to="/analytics">
        <div className="habit-top">
          <span>
            <CalendarDays size={17} />
            Showing up
          </span>
          <ArrowUpRight size={17} />
        </div>
        <div className="habit-middle">
          <strong>
            <AnimatedNumber value={logs.length} />
            <small>of 7 days checked in</small>
          </strong>
          <svg className="habit-ring" viewBox="0 0 84 84" aria-hidden="true">
            <circle cx="42" cy="42" r="33" />
            <circle
              className="habit-ring-value"
              cx="42"
              cy="42"
              r="33"
              pathLength="100"
              strokeDasharray={`${coverage} 100`}
            />
          </svg>
        </div>
        <p>
          Attention, at your own pace
          <span>
            {s.goals.filter((g) => g.current >= g.target).length} of{" "}
            {s.goals.length} goals complete
          </span>
        </p>
      </Link>
    </div>
  );
}
