import { useId, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
const topics = [
  {
    id: "comfort",
    label: "Cheek comfort",
    short: "Comfort",
    x: 33,
    y: 59,
    title: "Cheek comfort",
    text: "Record tightness or comfort after cleansing. Photos do not measure hydration.",
  },
  {
    id: "texture",
    label: "Natural texture",
    short: "Texture",
    x: 50,
    y: 38,
    title: "Natural skin texture",
    text: "Texture is normal. Use consistent lighting when comparing progress photos.",
  },
  {
    id: "rest",
    label: "Under-eye care",
    short: "Rest",
    x: 66,
    y: 52,
    title: "Under-eye care",
    text: "Be gentle around the eyes. Facial appearance does not measure sleep quality.",
  },
] as const;
export default function BeautyExplorer({
  stage = 0,
  compact = false,
  portrait = "campaign",
}: {
  stage?: number;
  compact?: boolean;
  portrait?: "campaign" | "onboarding" | "reflection";
}) {
  const [selected, setSelected] = useState(0),
    [paused, setPaused] = useState(false);
  const id = useId().replace(/:/g, "");
  const topic = topics[selected];
  const prefix =
    portrait === "campaign" ? "campaign-portrait" : `${portrait}-editorial`;
  const offset =
    portrait === "onboarding" ? -8 : portrait === "reflection" ? 5 : 0;
  return (
    <section
      className={`beauty-explorer ${compact ? "compact" : ""} ${paused ? "paused" : ""}`}
      data-stage={stage}
      data-zone={topic.id}
      aria-label="Illustrative facial skincare explorer"
    >
      <div className="beauty-image-frame">
        <img
          className="beauty-campaign"
          src={`/images/${prefix}-960.webp`}
          srcSet={`/images/${prefix}-480.webp 480w, /images/${prefix}-960.webp 960w`}
          sizes="(max-width:760px) calc(100vw - 40px), (max-width:1000px) 50vw, 430px"
          width="960"
          height="1200"
          alt={`Original illustrative skincare editorial portrait of an adult ${portrait === "reflection" ? "man" : "woman"} with natural skin texture`}
          decoding="async"
        />
        <div className="beauty-scene-heading">
          <span>
            <Sparkles size={12} />
            SKIN EXPLORER
          </span>
          <button
            className="beauty-motion"
            type="button"
            aria-label={
              paused
                ? "Play illustrative facial animation"
                : "Pause illustrative facial animation"
            }
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </div>
        <svg
          className="beauty-contours"
          viewBox="0 0 100 125"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={id} x1="0" x2="1">
              <stop offset="0" stopColor="#faffed" stopOpacity="0" />
              <stop offset=".5" stopColor="#faffed" stopOpacity=".3" />
              <stop offset="1" stopColor="#faffed" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g transform={`translate(0 ${offset})`}>
            <g
              className="beauty-brackets"
              fill="none"
              stroke="#fffef6"
              strokeWidth=".4"
              strokeLinecap="round"
            >
              <path d="M27 44V39Q27 35 31 35H37M63 35H69Q73 35 73 39V44M27 83V89Q27 94 32 94H38M62 94H68Q73 94 73 89V83" />
            </g>
            <g
              className="beauty-dots"
              fill="none"
              stroke="#fffef6"
              strokeWidth=".22"
              strokeDasharray=".15 1.9"
              strokeLinecap="round"
            >
              <path className="contour-forehead" d="M39 49Q50 45 61 49" />
              <path
                className="contour-eyes"
                d="M34 64Q40 68 46 64M54 64Q60 68 66 64"
              />
              <path
                className="contour-cheeks"
                d="M32 72Q32 76 37 77M68 72Q68 76 63 77"
              />
            </g>
            <g className="beauty-scan">
              <rect
                x="24"
                y="36"
                width="52"
                height=".35"
                fill={`url(#${id})`}
              />
            </g>
          </g>
        </svg>
        {topics.map((t, i) => (
          <button
            key={t.id}
            className={`beauty-hotspot ${i === selected ? "selected" : ""}`}
            style={{ left: `${t.x}%`, top: `${t.y + offset / 1.25}%` }}
            type="button"
            aria-label={`Explore ${t.label.toLowerCase()}`}
            aria-pressed={selected === i}
            aria-controls={`beauty-detail-${id}`}
            onClick={() => setSelected(i)}
          >
            <span />
            <span className="sr-only">{t.short}</span>
          </button>
        ))}
        <span className="beauty-image-note">Illustrative portrait</span>
      </div>
      <div className="beauty-explorer-bottom">
        <div
          className="beauty-topic-tabs"
          role="group"
          aria-label="Explore skincare topics"
        >
          {topics.map((t, i) => (
            <button
              type="button"
              key={t.id}
              aria-pressed={selected === i}
              className={selected === i ? "selected" : ""}
              onClick={() => setSelected(i)}
            >
              {t.short}
            </button>
          ))}
        </div>
        <div
          id={`beauty-detail-${id}`}
          className="beauty-context"
          aria-live="polite"
          aria-atomic="true"
        >
          <h3>{topic.title}</h3>
          <p>{compact ? topic.text.split(".")[0] + "." : topic.text}</p>
        </div>
        <p className="beauty-disclosure">
          Visual demonstration only. No skin measurements or diagnosis.
        </p>
      </div>
    </section>
  );
}
