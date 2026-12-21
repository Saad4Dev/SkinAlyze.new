import { useIsDemo } from "../data/workspace";
import { useAccount } from "../data/accountStore";
import { usePreference } from "../demo/preferences";
import { logScore, today, useWorkspace as useDemo } from "../data/workspace";
import { AnimatedNumber, AnimatedProgress } from "../demo/motion";

function dateKey(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

function average(scores: number[]) {
  return scores.length
    ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
    : null;
}

export default function ActivitySummary() {
  const isDemo = useIsDemo();
  const photos = useAccount((s) => s.photos);
  const { logs, routineHistory, routineDate, routine, analyses } = useDemo();
  const [period, setPeriod] = usePreference("activity-period", [7, 30], 7);
  const from = dateKey(period - 1);
  const until = today();
  const currentLogs = logs.filter(
    (log) => log.date >= from && log.date <= until,
  );
  const previousLogs = logs.filter(
    (log) => log.date >= dateKey(period * 2 - 1) && log.date < from,
  );
  const currentAverage = average(
    currentLogs.map((log) => logScore(log.condition)),
  );
  const previousAverage = average(
    previousLogs.map((log) => logScore(log.condition)),
  );
  const difference =
    currentAverage === null || previousAverage === null
      ? null
      : currentAverage - previousAverage;
  const tracked = { ...routineHistory };
  if (tracked[routineDate] === undefined) {
    tracked[routineDate] = Object.values(routine).filter(Boolean).length;
  }
  const activeDays = Object.entries(tracked).filter(
    ([date, count]) => date >= from && date <= until && count > 0,
  ).length;
  const recentReports = (isDemo ? analyses : photos).filter((report) => {
    const d = new Date(report.date);
    return (
      d >= new Date(from + "T00:00") && d < new Date(dateKey(-1) + "T00:00")
    );
  });

  return (
    <section className="panel activity-summary">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h2>Progress at a glance</h2>
        </div>
        <div className="segmented" role="group" aria-label="Activity period">
          {[7, 30].map((days) => (
            <button
              key={days}
              aria-pressed={period === days}
              className={period === days ? "selected" : ""}
              onClick={() => setPeriod(days)}
            >
              {days} days
            </button>
          ))}
        </div>
      </div>
      <div className="activity-grid">
        <div>
          <h3>Journal check-ins</h3>
          <strong>
            <AnimatedNumber value={currentLogs.length} />{" "}
            <small>/ {period} days</small>
          </strong>
          <AnimatedProgress
            label="Journal coverage"
            max={period}
            value={currentLogs.length}
          />
          <p>
            {!isDemo
              ? `${currentLogs.length} check-ins in this period; ${previousLogs.length} in the previous period.`
              : difference === null
                ? "Log in both periods to compare journal scores."
                : `${difference > 0 ? "+" : ""}${difference} points vs. the previous period (illustrative journal score).`}
          </p>
        </div>
        <div>
          <h3>Routine consistency</h3>
          <strong>
            <AnimatedNumber value={activeDays} /> <small>/ {period} days</small>
          </strong>
          <AnimatedProgress
            label="Days with routine activity"
            max={period}
            value={activeDays}
          />
          <p>
            Days with at least one checked-off routine step. History accumulates
            as you use the checklist.
          </p>
        </div>
        <div>
          <h3>{isDemo ? "Sample reports" : "Saved reflections"}</h3>
          <strong>
            <AnimatedNumber value={recentReports.length} />
          </strong>
          <p>
            {recentReports.length
              ? `Most recent · ${new Date(recentReports[0].date).toLocaleDateString()}`
              : isDemo
                ? "Run a sample analysis to start your report history."
                : "Save a reflection to start your progress history."}
          </p>
        </div>
      </div>
    </section>
  );
}
