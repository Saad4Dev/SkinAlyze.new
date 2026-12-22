import { useId, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
const topics = [
  {
    id: "comfort",
    label: "Cheek comfort",
    short: "Comfort",
    x: 33,
    y: 59,
    title: "How does your skin feel?",
    text: "Notice comfort or tightness after cleansing. Record your own observations; a photograph cannot measure hydration.",
  },
  {
    id: "texture",
    label: "Natural texture",
    short: "Texture",
    x: 50,
    y: 38,
    title: "Texture is part of real skin.",
    text: "Pores and fine surface details are normal. Compare photographs in similar light rather than treating a visual change as a measurement.",
  },
  {
    id: "rest",
    label: "Under-eye care",
    short: "Rest",
    x: 66,
    y: 52,
    title: "A gentle moment of care.",
    text: "Avoid rubbing the delicate eye area. Your sleep journal can help you reflect on your routine; facial appearance does not measure sleep quality.",
  },
] as const;
export default function BeautyExplorer({
  stage = 0,
  compact = false,
}: {
  stage?: number;
  compact?: boolean;
}) {
  const [selected, setSelected] = useState(0),
    [paused, setPaused] = useState(false);
  const id = useId().replace(/:/g, "");
  const topic = topics[selected];
  return (
    <section
      className={`beauty-explorer ${compact ? "compact" : ""} ${paused ? "paused" : ""}`}
      data-stage={stage}
      aria-label="Illustrative facial skincare explorer"
    >
      <div className="beauty-image-frame">
        <img
          className="beauty-campaign"
          src="/images/campaign-portrait-960.webp"
          srcSet="/images/campaign-portrait-480.webp 480w, /images/campaign-portrait-960.webp 960w"
          sizes="(max-width:760px) calc(100vw - 40px), (max-width:1000px) 50vw, 430px"
          width="960"
          height="1200"
          alt="Original illustrative portrait of an adult woman with natural dewy skin against a pale sage studio background"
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
              <stop offset=".5" stopColor="#faffed" stopOpacity=".9" />
              <stop offset="1" stopColor="#faffed" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g
            className="beauty-brackets"
            fill="none"
            stroke="#fffef6"
            strokeWidth=".65"
            strokeLinecap="round"
          >
            <path d="M27 44V39Q27 35 31 35H37M63 35H69Q73 35 73 39V44M27 83V89Q27 94 32 94H38M62 94H68Q73 94 73 89V83" />
          </g>
          <g
            className="beauty-dots"
            fill="none"
            stroke="#fffef6"
            strokeWidth=".45"
            strokeDasharray=".2 1.6"
            strokeLinecap="round"
          >
            <path d="M34 51Q50 42 66 51M35 54Q50 47 65 54" />
            <ellipse cx="40" cy="65" rx="8" ry="3.8" />
            <ellipse cx="60" cy="65" rx="8" ry="3.8" />
            <path d="M30 70Q27 77 37 80Q43 81 43 76Q41 71 30 70ZM70 70Q73 77 63 80Q57 81 57 76Q59 71 70 70Z" />
          </g>
          <g className="beauty-scan">
            <rect x="24" y="36" width="52" height="1" fill={`url(#${id})`} />
          </g>
        </svg>
        {topics.map((t, i) => (
          <button
            key={t.id}
            className={`beauty-hotspot ${i === selected ? "selected" : ""}`}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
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
        <span className="beauty-image-note">
          Original illustrative portrait · Not your skin
        </span>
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
          {!compact && <p>{topic.text}</p>}
        </div>
        <p className="beauty-disclosure">
          Visual demonstration only. No skin measurements or diagnosis.
        </p>
      </div>
    </section>
  );
}
