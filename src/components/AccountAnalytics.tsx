import { useState } from "react";
import { useAccount } from "../data/accountStore";
import { PageHeading, downloadFile } from "../demo/ui";
import ActivitySummary from "./ActivitySummary";
export default function AccountAnalytics() {
  const s = useAccount();
  const [period, setPeriod] = useState(30);
  const from = new Date();
  from.setDate(from.getDate() - period + 1);
  const key = from.toISOString().slice(0, 10);
  const logs = s.logs.filter((l) => l.date >= key);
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
        description="Trends calculated from your own saved observations."
        action={
          <button
            className="button secondary"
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
            Export journal
          </button>
        }
      />
      <section className="panel">
        <div className="panel-heading">
          <h2>Your observation period</h2>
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
        </div>
        <div className="account-analytics">
          {[
            ["Days checked in", logs.length],
            ["Average water (glasses)", avg("water")],
            ["Average sleep (hours)", avg("sleep")],
            [
              "High-stress entries",
              logs.filter((l) => l.stress === "High").length,
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <p>{label}</p>
              <strong className="large-number">{value}</strong>
            </div>
          ))}
        </div>
      </section>
      <ActivitySummary />
      <section className="panel">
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
            Save your first daily check-in to see your own trends.
          </p>
        )}
        <p className="muted">
          These are self-reported categories. Associations do not establish
          causes or diagnose conditions.
        </p>
      </section>
      <section className="panel">
        <h2>Observation history</h2>
        {logs.map((l) => (
          <details className="insight-disclosure" key={l.date}>
            <summary>
              {l.date} · {l.condition}
            </summary>
            <p>
              {l.water} glasses water · {l.sleep} hours sleep · {l.stress}{" "}
              stress
            </p>
            <p>{l.notes || "No notes recorded."}</p>
          </details>
        ))}
      </section>
    </>
  );
}
