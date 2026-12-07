import { seedScores, useDemo, logScore } from "./store";
export default function Trend({ period = 14 }: { period?: number }) {
  const { logs } = useDemo();
  const scores = [
    ...seedScores,
    ...logs
      .slice()
      .reverse()
      .map((x) => logScore(x.condition)),
  ].slice(-period);
  const points = scores
    .map(
      (s, i) =>
        `${32 + (i * 636) / Math.max(1, scores.length - 1)},${175 - (s - 40) * 2.1}`,
    )
    .join(" ");
  return (
    <div className="trend">
      <svg
        viewBox="0 0 700 210"
        role="img"
        aria-label={`Illustrative skin score trend: ${scores.join(", ")}`}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#8eb98a" stopOpacity=".3" />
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
              stroke="#e9ede7"
              strokeDasharray="4 5"
            />
            <text x="0" y={179 - (n - 40) * 2.1} fill="#5c6d53" fontSize="11">
              {n}
            </text>
          </g>
        ))}
        <polygon points={`32,185 ${points} 668,185`} fill="url(#chart-fill)" />
        <polyline
          points={points}
          fill="none"
          stroke="#5f8861"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {scores.map((s, i) => (
          <circle
            key={i}
            cx={32 + (i * 636) / Math.max(1, scores.length - 1)}
            cy={175 - (s - 40) * 2.1}
            r={i === scores.length - 1 ? 5 : 2.5}
            fill="#5f8861"
          />
        ))}
        <text x="32" y="207" fill="#5c6d53" fontSize="11">
          Earlier
        </text>
        <text x="633" y="207" fill="#5c6d53" fontSize="11">
          Latest
        </text>
      </svg>
    </div>
  );
}
