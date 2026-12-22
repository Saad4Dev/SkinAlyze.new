import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Droplets, Moon, CalendarDays } from "lucide-react";
import { useAccount } from "../data/accountStore";
import { PageHeading, downloadFile } from "../demo/ui";
import ActivitySummary from "./ActivitySummary";
import JournalChart from "./JournalChart";
import { dateKey, recentLogs } from "../lib/workspaceInsights";
export default function AccountAnalytics() {
  const s = useAccount();
  const [period, setPeriod] = useState(30);
  const logs = recentLogs(s.logs, period);
  const avg = (field: "water" | "sleep") =>
    logs.length
      ? (logs.reduce((sum, l) => sum + l[field], 0) / logs.length).toFixed(1)
      : "—";
  const conditions = ["Clear", "Balanced", "Sensitive", "Breakout"];
  return (
    <>
      <PageHeading
        eyebrow="NOTICE YOUR PROGRESS"
        title="Your story, a little clearer."
        description="Your habits in perspective. Your observations, without a score."
        action={
          <button
            className="button secondary"
            disabled={!logs.length}
            onClick={() =>
              downloadFile(
                "SkinAlyze-journal.csv",
                "Date,Condition,Water glasses,Sleep hours,Stress,Diet\n" +
                  logs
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
      <div className="insights-toolbar">
        <p>
          <span className="status-dot" /> Based on {logs.length} saved
          observations
        </p>
        <label>
          Observation period
          <select
            aria-label="Analytics period"
            value={period}
            onChange={(e) => setPeriod(+e.target.value)}
          >
            {[7, 30, 90, 730].map((n) => (
              <option key={n} value={n}>
                Last {n} days
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="three-col insight-totals">
        {[
          {
            icon: CalendarDays,
            label: "Days checked in",
            value: logs.length,
            unit: `of ${period} days`,
          },
          {
            icon: Droplets,
            label: "Average water",
            value: avg("water"),
            unit: "glasses per logged day",
          },
          {
            icon: Moon,
            label: "Average sleep",
            value: avg("sleep"),
            unit: "hours per logged day",
          },
        ].map(({ icon: Icon, label, value, unit }) => (
          <section className="panel" key={label}>
            <Icon size={22} />
            <p>{label}</p>
            <strong className="large-number">{value}</strong>
            <small className="muted">{unit}</small>
          </section>
        ))}
      </div>
      <JournalChart logs={logs} />
      <div className="two-col">
        <section className="panel observation-calendar">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">THE LAST FOUR WEEKS</p>
              <h2>A little showing up</h2>
            </div>
            <CalendarDays size={21} />
          </div>
          <div className="observation-days">
            {Array.from({ length: 28 }, (_, i) => {
              const date = dateKey(i - 27);
              const log = s.logs.find((l) => l.date === date);
              return (
                <Link
                  key={date}
                  to={`/daily-log?date=${date}`}
                  className={
                    log
                      ? `has-entry condition-${log.condition.toLowerCase()}`
                      : ""
                  }
                  aria-label={`${date}: ${log ? log.condition : "not logged"}`}
                  title={`${date}: ${log ? log.condition : "not logged"}`}
                >
                  {new Date(date + "T12:00:00").getDate()}
                </Link>
              );
            })}
          </div>
          <p className="muted">
            Coloured days have a saved entry. Choose any day to open its
            journal.
          </p>
        </section>
        <section className="panel condition-distribution">
          <p className="eyebrow">IN YOUR OWN WORDS</p>
          <h2>How your skin felt</h2>
          {logs.length ? (
            conditions.map((c) => {
              const count = logs.filter((l) => l.condition === c).length;
              return (
                <div className="history-row" key={c}>
                  <span>{c}</span>
                  <progress
                    aria-label={`${c} entries`}
                    value={count}
                    max={logs.length}
                  />
                  <strong>{count}</strong>
                </div>
              );
            })
          ) : (
            <p className="empty-text">
              Your first check-in will begin this picture.
            </p>
          )}
          <p className="muted">
            Self-reported categories, not clinical measurements. Patterns do not
            establish causes.
          </p>
        </section>
      </div>
      <ActivitySummary />
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">THE DETAILS BEHIND THE PATTERNS</p>
            <h2>Observation history</h2>
          </div>
          <span className="tag">{logs.length} entries</span>
        </div>
        {logs.length ? (
          [...logs].reverse().map((l) => (
            <details className="insight-disclosure" key={l.date}>
              <summary>
                {l.date} · {l.condition}
              </summary>
              <p>
                {l.water} glasses water · {l.sleep} hours sleep · {l.stress}{" "}
                stress
              </p>
              <p>{l.notes || "No notes recorded."}</p>
              <Link className="text-link" to={`/daily-log?date=${l.date}`}>
                Open this journal entry
              </Link>
            </details>
          ))
        ) : (
          <p className="empty-text">
            Save a daily check-in to start your history.
          </p>
        )}
      </section>
    </>
  );
}
