import { CSSProperties, useEffect, useId, useRef, useState } from "react";
import { AnimatedNumber } from "./motion";
import { seedScores, useWorkspace as useDemo, logScore } from "../data/workspace";
export default function Trend({ period = 14 }: { period?: number }) {
  const { logs } = useDemo();
  const id = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const chart = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = chart.current;
    if (!element || !("IntersectionObserver" in window)) return;
    element.dataset.chartMotion = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        delete element.dataset.chartMotion;
        observer.disconnect();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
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
  const activeIndex = Math.min(
    selected ?? pointsData.length - 1,
    pointsData.length - 1,
  );
  const current = pointsData[activeIndex];
  const x = (i: number) => 32 + (i * 636) / Math.max(1, pointsData.length - 1);
  const y = (score: number) => 175 - (score - 40) * 2.1;
  const points = pointsData
    .map(({ score }, i) => `${x(i)},${y(score)}`)
    .join(" ");
  return (
    <div ref={chart} className="trend">
      <svg
        viewBox="0 33 700 177"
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
        <g key={points} className="trend-plot">
          <polygon
            className="trend-area"
            points={`32,185 ${points} 668,185`}
            fill={`url(#${id})`}
          />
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
            <g
              key={i}
              className="trend-data-point"
              style={{ "--point-delay": `${180 + i * 32}ms` } as CSSProperties}
            >
              <circle cx={x(i)} cy={y(score)} r="3" fill="#5f8861" />
              <circle
                className="chart-hit"
                cx={x(i)}
                cy={y(score)}
                r="15"
                fill="transparent"
                onMouseEnter={() => setSelected(i)}
                onClick={() => setSelected(i)}
              />
            </g>
          ))}
        </g>
        <g
          className="trend-guide"
          style={{ transform: `translateX(${x(activeIndex)}px)` }}
          aria-hidden="true"
        >
          <line
            x1="0"
            x2="0"
            y1="49"
            y2="185"
            stroke="#5f8861"
            strokeOpacity=".22"
            strokeDasharray="3 5"
          />
        </g>
        <g
          className="trend-cursor"
          style={{
            transform: `translate(${x(activeIndex)}px, ${y(current.score)}px)`,
          }}
          pointerEvents="none"
          aria-hidden="true"
        >
          <circle r="12" fill="#5f8861" fillOpacity=".12" />
          <circle r="6" fill="#5f8861" stroke="#fffdf6" strokeWidth="3" />
        </g>
        <text x="32" y="207" fill="#5c6d53" fontSize="11">
          Earlier
        </text>
        <text x="633" y="207" fill="#5c6d53" fontSize="11">
          Latest
        </text>
      </svg>
      <div className="chart-inspector">
        <span key={current.label} className="chart-point-label">
          <i />
          {current.label} · {current.source}
        </span>
        <strong>
          <AnimatedNumber value={current.score} fromPrevious />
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
          value={activeIndex}
          aria-valuetext={`${current.label}, ${current.source}, ${current.score} out of 100`}
          onChange={(e) => setSelected(+e.target.value)}
        />
      </label>
    </div>
  );
}
