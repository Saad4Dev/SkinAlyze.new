import AccountAnalytics from "../../components/AccountAnalytics";
import { useIsDemo } from "../../data/workspace";
import ActivitySummary from "../../components/ActivitySummary";
import { Link } from "react-router-dom";
import { usePreference } from "../../demo/preferences";
import { Download, CalendarDays, ScanFace, TrendingUp } from "lucide-react";
import { useWorkspace as useDemo, logScore } from "../../data/workspace";
import { PageHeading, downloadFile } from "../../demo/ui";
import { AnimatedNumber } from "../../demo/motion";
import Trend from "../../demo/Trend";
export default function AnalyticsPage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [period, setPeriod] = usePreference("analytics-period", [7, 14], 14);
  const average = s.logs.length
    ? Math.round(
        s.logs.reduce((a, l) => a + logScore(l.condition), 0) / s.logs.length,
      )
    : 84;
  if (!isDemo) return <AccountAnalytics />;
  return (
    <>
      <PageHeading
        eyebrow="NOTICE YOUR PROGRESS"
        title="Your story, a little clearer."
        description="See your check-ins come together. Find space for better habits."
        action={
          <button
            className="button secondary"
            onClick={() =>
              downloadFile(
                "SkinAlyze-journal.csv",
                "Date,Condition,Water glasses,Sleep hours,Stress,Diet\n" +
                  s.logs
                    .map((l) =>
                      [l.date, l.condition, l.water, l.sleep, l.stress, l.diet]
                        .map((v) => '"' + String(v).replace(/"/g, '""') + '"')
                        .join(","),
                    )
                    .join("\n"),
                "text/csv",
              )
            }
          >
            <Download size={16} />
            Export journal
          </button>
        }
      />
      <div className="three-col analytics-stats">
        {[
          {
            icon: TrendingUp,
            title: s.logs.length ? "Journal-based score" : "Sample skin score",
            value: average,
            suffix: "/100",
            caption: s.logs.length
              ? "Based on your check-ins"
              : "Sample insights",
          },
          {
            icon: CalendarDays,
            title: "Days checked in",
            value: s.logs.length,
            caption: "Your saved journal entries",
          },
          {
            icon: ScanFace,
            title: "Sample reports",
            value: s.analyses.length,
            caption: "Reports you’ve explored",
          },
        ].map(({ icon: Icon, title, value, suffix, caption }) => (
          <section className="panel" key={title}>
            <Icon size={22} />
            <p>{title}</p>
            <strong className="large-number">
              <AnimatedNumber value={value} />
              {suffix}
            </strong>
            <small className="muted">{caption}</small>
          </section>
        ))}
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">EVERY LITTLE STEP COUNTS</p>
            <h2>Your skin over time</h2>
          </div>
          <select
            aria-label="Analytics period"
            value={period}
            onChange={(e) => setPeriod(+e.target.value)}
          >
            <option value={14}>Last 14 points</option>
            <option value={7}>Last 7 points</option>
          </select>
        </div>
        <Trend period={period} />
        <p className="chart-footnote">
          Illustrative scores from sample insights and journal check-ins.
        </p>
      </section>
      <ActivitySummary />
      <section className="panel report-history">
        <div className="panel-heading">
          <h2>Analysis history</h2>
          <Link to="/analysis" className="text-link">
            Open skin analysis
          </Link>
        </div>
        {s.analyses.length ? (
          s.analyses.slice(0, 5).map((report) => (
            <div className="history-row" key={report.id}>
              <span>
                <ScanFace size={16} /> Simulated analysis
              </span>
              <time dateTime={report.date}>
                {new Date(report.date).toLocaleDateString()}
              </time>
              <strong>{report.score}/100</strong>
            </div>
          ))
        ) : (
          <p className="muted">
            Your sample reports will appear here after you run a simulated
            analysis.
          </p>
        )}
      </section>
      <section className="insight-accordion">
        <div className="section-title">
          <div>
            <p className="eyebrow">BEYOND THE NUMBERS</p>
            <h2>Little patterns worth noticing.</h2>
          </div>
        </div>
        {[
          {
            title: "What does my skin score mean?",
            text: "The chart uses illustrative values for your journal check-ins: Clear 92, Balanced 80, Sensitive 65 and Breakout 55. These scores are not clinical measurements.",
          },
          {
            title: "How do sleep and hydration connect?",
            text: s.logs.length
              ? `Across ${s.logs.length} saved check-in(s), your journal holds your own observations. Compare days in the chart and look for changes that feel meaningful to you. We do not infer medical causation from your entries.`
              : "Start with a few check-ins to build your own history. Sleep and water averages will appear here as you log.",
          },
          {
            title: "What should I try next?",
            text: "Choose one manageable habit, keep your routine simple, and note how you feel. If a concern persists or changes unexpectedly, speak with a qualified professional.",
          },
        ].map((item, i) => (
          <details key={item.title} className="insight-disclosure">
            <summary>
              <span>0{i + 1}</span>
              {item.title}
              <b>+</b>
            </summary>
            <p>{item.text}</p>
          </details>
        ))}
      </section>
      <div className="two-col">
        <section className="panel">
          <h2>The habits behind the moments</h2>
          <p className="muted">
            Averages from your journal. Associations do not prove causes.
          </p>
          {[
            [
              "Water intake",
              s.logs.length
                ? (
                    s.logs.reduce((a, l) => a + l.water, 0) / s.logs.length
                  ).toFixed(1) + " glasses"
                : "No check-ins yet",
            ],
            [
              "Sleep",
              s.logs.length
                ? (
                    s.logs.reduce((a, l) => a + l.sleep, 0) / s.logs.length
                  ).toFixed(1) + " hours"
                : "No check-ins yet",
            ],
          ].map(([label, value]) => (
            <div className="history-row" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>
        <section className="soft-panel">
          <p className="eyebrow">A THOUGHTFUL REMINDER</p>
          <h2>Your skin has seasons.</h2>
          <p>
            Everyday changes are normal. Use this journal to reflect on your
            routine, not diagnose a condition. A dermatologist can help with
            persistent concerns.
          </p>
        </section>
      </div>
    </>
  );
}
