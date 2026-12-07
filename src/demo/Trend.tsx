import { useId, useState } from "react";
import { seedScores, useDemo, logScore } from "./store";
export default function Trend({ period = 14 }: { period?: number }) {
  const { logs } = useDemo();
  const id = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const pointsData = [
    ...seedScores.map((score, i) => ({
      score,
      label: `Sample ${i + 1}`,
      source: "Illustrative baseline",
    })),
    ...logs
      .slice()
      .reverse()
      .map((x) => ({
        score: logScore(x.condition),
        label: x.date,
        source: `Journal · ${x.condition}`,
      })),
  ].slice(-period);
  const current =
    pointsData[
      Math.min(selected ?? pointsData.length - 1, pointsData.length - 1)
    ];
  const points = pointsData
    .map(
      ({ score }, i) =>
        `${32 + (i * 636) / Math.max(1, pointsData.length - 1)},${175 - (score - 40) * 2.1}`,
    )
    .join(" ");
  return (
    <div className="trend">
      <svg
        viewBox="0 0 700 210"
        role="img"
        aria-label={`Illustrative skin score trend: ${pointsData.map((x) => x.score).join(", ")}`}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#8eb98a" stopOpacity=".35" />
            <stop offset="1" stopColor="#8eb98a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[60, 80, 100].map((n) => (
          <g key={n}>
            <line
              x1="32"
              x2="668"
              y1={175 - (n - 40) * 2.1}
              y2={175 - (n - 40) * 2.1}
              stroke="#e3e9df"
              strokeDasharray="3 6"
            />
            <text x="0" y={179 - (n - 40) * 2.1} fill="#5c6d53" fontSize="11">
              {n}
            </text>
          </g>
        ))}
        <polygon points={`32,185 ${points} 668,185`} fill={`url(#${id})`} />
        <polyline
          className="trend-line"
          pathLength="1"
          points={points}
          fill="none"
          stroke="#5f8861"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {pointsData.map(({ score }, i) => (
          <g key={i}>
            <circle
              cx={32 + (i * 636) / Math.max(1, pointsData.length - 1)}
              cy={175 - (score - 40) * 2.1}
              r={i === (selected ?? pointsData.length - 1) ? 6 : 3}
              fill="#5f8861"
            />
            <circle
              className="chart-hit"
              cx={32 + (i * 636) / Math.max(1, pointsData.length - 1)}
              cy={175 - (score - 40) * 2.1}
              r="15"
              fill="transparent"
              onMouseEnter={() => setSelected(i)}
              onClick={() => setSelected(i)}
            />
          </g>
        ))}
        <text x="32" y="207" fill="#5c6d53" fontSize="11">
          Earlier
        </text>
        <text x="633" y="207" fill="#5c6d53" fontSize="11">
          Latest
        </text>
      </svg>
      <div className="chart-inspector">
        <span>
          <i />
          {current.label} · {current.source}
        </span>
        <strong>
          {current.score}
          <small>/100</small>
        </strong>
      </div>
      <label className="chart-slider">
        Explore data points
        <input
          aria-label="Explore chart data points"
          type="range"
          min="0"
          max={pointsData.length - 1}
          value={selected ?? pointsData.length - 1}
          onChange={(e) => setSelected(+e.target.value)}
        />
      </label>
    </div>
  );
}
