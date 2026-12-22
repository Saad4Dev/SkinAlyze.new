import { useState } from "react";
import { Droplets, Moon, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import type { Log } from "../demo/store";

export default function JournalChart({ logs }: { logs: Log[] }) {
  const [metric, setMetric] = useState<"water" | "sleep">("water");
  const label = metric === "water" ? "Water (glasses)" : "Sleep (hours)";
  const max = Math.max(
    metric === "water" ? 8 : 10,
    ...logs.map((l) => l[metric]),
  );
  const start = logs.length
    ? new Date(logs[0].date + "T12:00:00").getTime()
    : 0;
  const end = logs.length
    ? new Date(logs[logs.length - 1].date + "T12:00:00").getTime()
    : 0;
  const x = (l: Log) =>
    logs.length === 1
      ? 380
      : 44 +
        ((new Date(l.date + "T12:00:00").getTime() - start) /
          Math.max(1, end - start)) *
          672;
  const y = (l: Log) => 172 - (l[metric] / max) * 132;
  return (
    <section className="panel journal-chart">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">PATTERNS, WITHOUT THE GUESSWORK</p>
          <h2>The rhythm of your days</h2>
        </div>
        <div
          className="segmented"
          role="group"
          aria-label="Journal chart metric"
        >
          {(["water", "sleep"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={metric === m}
              className={metric === m ? "selected" : ""}
              onClick={() => setMetric(m)}
            >
              {m === "water" ? <Droplets size={15} /> : <Moon size={15} />}{" "}
              {m === "water" ? "Water" : "Sleep"}
            </button>
          ))}
        </div>
      </div>
      {logs.length ? (
        <>
          <svg
            className="journal-svg"
            viewBox="0 0 760 215"
            role="img"
            aria-label={`${label}, from ${logs.length} saved observations`}
          >
            {[0, 0.5, 1].map((r) => (
              <g key={r}>
                <line
                  x1="44"
                  x2="716"
                  y1={172 - r * 132}
                  y2={172 - r * 132}
                  stroke="currentColor"
                  opacity=".13"
                />
                <text x="8" y={177 - r * 132}>
                  {Math.round(max * r * 10) / 10}
                </text>
              </g>
            ))}
            {logs.length > 1 && (
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                points={logs.map((l) => `${x(l)},${y(l)}`).join(" ")}
              />
            )}
            {logs.map((l) => (
              <circle
                key={l.date}
                cx={x(l)}
                cy={y(l)}
                r="4.5"
                fill="currentColor"
                stroke="var(--studio-paper)"
                strokeWidth="2"
              >
                <title>
                  {l.date}: {l[metric]}{" "}
                  {metric === "water" ? "glasses" : "hours"}
                </title>
              </circle>
            ))}
            <text x="44" y="205">
              {logs[0].date}
            </text>
            <text x="716" y="205" textAnchor="end">
              {logs[logs.length - 1].date}
            </text>
          </svg>
          <p className="muted">
            {label} · Only saved observations are plotted. Missing days are not
            zero values.
          </p>
          <details className="chart-data">
            <summary>View chart data</summary>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">{label}</th>
                    <th scope="col">Skin felt</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l.date}>
                      <th scope="row">{l.date}</th>
                      <td>{l[metric]}</td>
                      <td>{l.condition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <div className="chart-empty">
          <BookOpen size={30} />
          <h3>Your patterns need a starting point.</h3>
          <p>
            A few journal entries will turn this space into a view of your
            actual habits.
          </p>
          <Link className="button secondary" to="/daily-log">
            Write your first check-in
          </Link>
        </div>
      )}
    </section>
  );
}
