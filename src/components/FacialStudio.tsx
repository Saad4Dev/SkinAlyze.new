import { useRef, useState, useId } from "react";
import { ArrowUpRight, ScanFace } from "lucide-react";
import { faceRegions, type FaceRegionId } from "../demo/faceRegions";
export default function FacialStudio({
  compact = false,
  scanning = false,
  selection,
}: {
  compact?: boolean;
  scanning?: boolean;
  selection?: {
    region: FaceRegionId;
    onChange: (region: FaceRegionId) => void;
  };
}) {
  const [localRegion, setLocalRegion] = useState<FaceRegionId>("hydration");
  const selected = selection?.region ?? localRegion;
  const selectRegion = selection?.onChange ?? setLocalRegion;
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const region = faceRegions.find((x) => x.id === selected)!;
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
          alt="Illustrative portrait for exploring skin insights"
          decoding="async"
          fetchPriority={compact ? "high" : "auto"}
        />
        <div className="face-vignette" />
        <div className="face-topline">
          <span>
            <ScanFace size={13} />
            SKIN EXPLORER
          </span>
          <span>SAMPLE</span>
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
        {faceRegions.map((r) => (
          <button
            key={r.id}
            className={`face-point ${selected === r.id ? "selected" : ""}`}
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            aria-label={`Explore ${r.label.toLowerCase()} marker`}
            aria-pressed={selected === r.id}
            onClick={() => selectRegion(r.id)}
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
          Illustrative portrait
        </div>
      </div>
      {!compact && (
        <div className="region-detail" aria-live="polite" aria-atomic="true">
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
          <p key={region.id} className="map-insight-change">
            {region.description}
          </p>
        </div>
      )}
    </div>
  );
}
