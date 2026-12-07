import { useRef, useState, useId } from "react";
import { ArrowUpRight, ScanFace } from "lucide-react";
const regions = [
  {
    id: "hydration",
    label: "Hydration",
    x: 34,
    y: 55,
    score: 78,
    caption: "A little extra comfort",
    description:
      "This sample cheek marker introduces the hydration part of a report. Explore a gentle moisturising step and note how your skin feels.",
  },
  {
    id: "texture",
    label: "Texture",
    x: 51,
    y: 32,
    score: 86,
    caption: "Embrace your natural texture",
    description:
      "Pores and texture are part of real skin. This fixed example shows where an app could explain texture observations; no photo is being evaluated.",
  },
  {
    id: "balance",
    label: "Balance",
    x: 65,
    y: 54,
    score: 88,
    caption: "Keep your ritual gentle",
    description:
      "A sample balance indicator for exploring your T-zone and cheek routine. These points are placed on an illustrative portrait, not detected by a model.",
  },
];
export default function FacialStudio({
  compact = false,
  scanning = false,
}: {
  compact?: boolean;
  scanning?: boolean;
}) {
  const [selected, setSelected] = useState("hydration");
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const region = regions.find((x) => x.id === selected)!;
  return (
    <div
      ref={root}
      className={`facial-studio ${compact ? "compact" : ""} ${scanning ? "is-scanning" : ""}`}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          window.matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          return;
        const rect = e.currentTarget.getBoundingClientRect();
        root.current?.style.setProperty(
          "--mx",
          `${((e.clientX - rect.left) / rect.width - 0.5) * 9}px`,
        );
        root.current?.style.setProperty(
          "--my",
          `${((e.clientY - rect.top) / rect.height - 0.5) * 7}px`,
        );
      }}
      onPointerLeave={() => {
        root.current?.style.setProperty("--mx", "0px");
        root.current?.style.setProperty("--my", "0px");
      }}
    >
      <div className="face-canvas">
        <img
          src="/images/skin-portrait.webp"
          width="768"
          height="960"
          alt="AI-created sample skincare portrait, not a patient photograph"
          decoding="async"
          fetchPriority={compact ? "high" : "auto"}
        />
        <div className="face-vignette" />
        <div className="face-topline">
          <span>
            <ScanFace size={13} />
            SKIN EXPLORER
          </span>
          <span>DEMO</span>
        </div>
        <svg className="face-mesh" viewBox="0 0 100 125" aria-hidden="true">
          <defs>
            <clipPath id={id}>
              <ellipse cx="50" cy="65" rx="27" ry="40" />
            </clipPath>
          </defs>
          <g
            clipPath={`url(#${id})`}
            fill="none"
            stroke="currentColor"
            strokeWidth=".18"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M10 ${30 + i * 7} Q50 ${10 + i * 8} 90 ${30 + i * 7}`}
              />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d={`M${20 + i * 8} 18 Q${5 + i * 11} 65 ${20 + i * 8} 110`}
              />
            ))}
            <ellipse cx="50" cy="65" rx="27" ry="40" />
          </g>
        </svg>
        <span className="scan-beam" aria-hidden="true" />
        <span className="frame-corner tl" />
        <span className="frame-corner tr" />
        <span className="frame-corner bl" />
        <span className="frame-corner br" />
        {regions.map((r) => (
          <button
            key={r.id}
            className={`face-point ${selected === r.id ? "selected" : ""}`}
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            aria-label={`Explore ${r.label.toLowerCase()} marker`}
            aria-pressed={selected === r.id}
            onClick={() => setSelected(r.id)}
          >
            <span />
            <b>
              {r.label}
              <ArrowUpRight size={10} />
            </b>
          </button>
        ))}
        {compact && (
          <div className="compact-readout" aria-live="polite">
            <strong>
              {region.label} <span>{region.score}/100</span>
            </strong>
            <small>{region.caption} · Sample</small>
          </div>
        )}
        <div className="face-caption">
          <span className="live-dot" />
          Illustrative portrait · No photo processing
        </div>
      </div>
      {!compact && (
        <div className="region-detail" key={region.id} aria-live="polite">
          <div>
            <p className="eyebrow">
              {region.label.toUpperCase()} · SAMPLE INDICATOR
            </p>
            <h3>{region.caption}</h3>
          </div>
          <strong>
            {region.score}
            <small>/100</small>
          </strong>
          <p>{region.description}</p>
        </div>
      )}
    </div>
  );
}
