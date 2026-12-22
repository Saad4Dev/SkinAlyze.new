import { useState, useId, type PointerEvent } from "react";
import { Droplets, Moon, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import type { Log } from "../demo/store";
import { recentLogs } from "../lib/workspaceInsights";

export default function JournalChart({
  logs: source,
  ranges = false,
}: {
  logs: Log[];
  ranges?: boolean;
}) {
  const [range, setRange] = useState(7);
  const logs = (ranges ? recentLogs(source, range) : [...source]).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const [metric, setMetric] = useState<"water" | "sleep">("water");
  const [selected, setSelected] = useState<number | null>(null);
  const gradient = useId().replace(/:/g, "");
  const index = Math.max(
    0,
    Math.min(selected ?? logs.length - 1, logs.length - 1),
  );
  const observation = logs[index];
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
  // Horizontal cubic handles keep curves within observed neighbouring values.
  // The smoothed line is a visual connector; only circles represent observations.
  const line = logs
    .map((l, i) =>
      i === 0
        ? `M${x(l)},${y(l)}`
        : `C${(x(logs[i - 1]) + x(l)) / 2},${y(logs[i - 1])} ${(x(logs[i - 1]) + x(l)) / 2},${y(l)} ${x(l)},${y(l)}`,
    )
    .join(" ");
  function selectAt(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * 760;
    let nearest = 0;
    logs.forEach((l, i) => {
      if (Math.abs(x(l) - position) < Math.abs(x(logs[nearest]) - position))
        nearest = i;
    });
    setSelected(nearest);
  }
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
      {ranges && (
        <div className="chart-range" role="group" aria-label="Chart date range">
          {[
            [1, "Daily"],
            [7, "Weekly"],
            [30, "Monthly"],
          ].map(([days, label]) => (
            <button
              key={days}
              aria-pressed={range === days}
              className={range === days ? "selected" : ""}
              onClick={() => {
                setRange(Number(days));
                setSelected(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {logs.length ? (
        <>
          <svg
            className="journal-svg"
            key={`${metric}-${range}-${logs.map((l) => l.date).join()}`}
            viewBox="0 0 760 245"
            onPointerMove={selectAt}
            onPointerDown={selectAt}
            role="img"
            aria-label={`${label}, from ${logs.length} saved observations`}
          >
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C7947D" stopOpacity=".38" />
                <stop offset="100%" stopColor="#C7947D" stopOpacity="0" />
              </linearGradient>
            </defs>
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
              <path
                className="chart-area-entrance"
                fill={`url(#${gradient})`}
                d={`${line} L${x(logs[logs.length - 1])},172 L${x(logs[0])},172 Z`}
              />
            )}
            {logs.length > 1 && (
              <path
                className="chart-line-entrance"
                d={line}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            )}
            <line
              x1={x(observation)}
              x2={x(observation)}
              y1="30"
              y2="172"
              stroke="currentColor"
              strokeDasharray="3 5"
              opacity=".3"
            />
            {logs.map((l, i) => (
              <circle
                key={l.date}
                cx={x(l)}
                cy={y(l)}
                r={i === index ? "7" : "4.5"}
                onMouseEnter={() => setSelected(i)}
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
            <g
              className="chart-tooltip"
              transform={`translate(${Math.min(635, Math.max(44, x(observation) - 65))},4)`}
              aria-hidden="true"
            >
              <rect width="128" height="38" rx="10" />
              <text x="64" y="16" textAnchor="middle">
                {observation.date}
              </text>
              <text x="64" y="30" textAnchor="middle">
                {observation[metric]} {metric === "water" ? "glasses" : "hours"}
              </text>
            </g>
            <text x="44" y="225">
              {logs[0].date}
            </text>
            <text x="716" y="225" textAnchor="end">
              {logs[logs.length - 1].date}
            </text>
          </svg>
          <div className="observation-inspector">
            <div aria-live="polite">
              <span>{observation.date}</span>
              <strong>
                {observation[metric]}{" "}
                <small>{metric === "water" ? "glasses" : "hours"}</small>
              </strong>
              <span>{observation.condition} · self-reported</span>
            </div>
            <label>
              Explore your observations
              <input
                type="range"
                aria-label="Explore journal observations"
                aria-valuetext={`${observation.date}: ${observation[metric]} ${metric === "water" ? "glasses" : "hours"}`}
                min={0}
                max={Math.max(1, logs.length - 1)}
                value={index}
                disabled={logs.length < 2}
                onChange={(e) => setSelected(+e.target.value)}
              />
            </label>
          </div>
          <p className="muted">
            {label} · Only saved observations are plotted. Missing days are not
            zero values. Curves connect observations; they are not predictions.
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
          <div className="chart-empty-art" aria-hidden="true">
            <img
              src="/images/simple-ritual.webp"
              alt=""
              width="900"
              height="600"
              loading="lazy"
            />
            <BookOpen size={24} />
          </div>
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
