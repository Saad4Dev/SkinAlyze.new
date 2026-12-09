import { useState } from "react";
import { ArrowRight, CalendarDays, ScanFace, Sparkles } from "lucide-react";
import { skinMetrics } from "../demo/skinInsights";
import { AnimatedProgress } from "../demo/motion";

const questions = [
  [
    "What does a sample report show?",
    "Six example scores explain what hydration, texture, oiliness, pores, redness and pigmentation can describe. Reports are simulated and use the same scores with any photo.",
  ],
  [
    "How does the care plan use my profile?",
    "Choose a skin type and interests. Your answers shape the care notes and routine suggestions you see. You can update them in Settings & profile.",
  ],
  [
    "What can I track over time?",
    "Journal how your skin feels, tick off routine steps and revisit sample reports. Progress summaries use your saved activity.",
  ],
  [
    "Where are my photos and entries stored?",
    "Photos stay on your device and are cleared when you leave analysis. Entries stay in this browser. Export them from your profile to keep a copy.",
  ],
];

export default function WelcomeFeatures({
  onExplore,
}: {
  onExplore: () => void;
}) {
  const [metric, setMetric] = useState<(typeof skinMetrics)[number]>(
    skinMetrics[0],
  );
  return (
    <div className="welcome-content">
      <div className="section-title">
        <div>
          <p className="eyebrow">INSIDE SKINALYZE</p>
          <h2>Understand your routine, one day at a time.</h2>
        </div>
      </div>
      <div className="welcome-features">
        <section className="panel">
          <ScanFace size={22} />
          <h3>Explore a sample report</h3>
          <p>
            Choose a photo or use an example profile, follow the simulated scan,
            then open each metric to see what it describes.
          </p>
        </section>
        <section className="panel">
          <Sparkles size={22} />
          <h3>Build your care plan</h3>
          <p>
            Set your skin type and interests, see morning and evening steps, and
            save essentials to your product shelf.
          </p>
        </section>
        <section className="panel">
          <CalendarDays size={22} />
          <h3>Make your habits visible</h3>
          <p>
            Keep a skin journal and compare check-ins, routines and report
            activity across the last 7 or 30 days.
          </p>
        </section>
      </div>
      <section className="panel welcome-metrics">
        <img
          src="/images/insight-portrait.webp"
          width="840"
          height="560"
          loading="lazy"
          decoding="async"
          alt="Editorial portrait of a man with natural skin texture"
        />
        <div>
          <p className="eyebrow">INTERACTIVE PREVIEW</p>
          <h2>What’s inside a skin report?</h2>
          <p>
            Explore six sample metrics. Portrait and values are illustrative.
          </p>
          <div
            className="care-filters"
            role="group"
            aria-label="Sample skin metric"
          >
            {skinMetrics.map((item) => (
              <button
                key={item.label}
                type="button"
                className={item === metric ? "selected" : ""}
                aria-pressed={item === metric}
                onClick={() => setMetric(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="welcome-metric-value">
            <strong>
              {metric.label} · {metric.score}/100 sample score
            </strong>
            <p>{metric.meaning}</p>
            <AnimatedProgress
              label={metric.label + " sample score"}
              value={metric.score}
              max={100}
            />
          </div>
        </div>
      </section>
      <section className="welcome-faq">
        <div>
          <p className="eyebrow">YOUR QUESTIONS</p>
          <h2>Before you begin</h2>
          <button type="button" className="button primary" onClick={onExplore}>
            Open preview workspace <ArrowRight size={16} />
          </button>
        </div>
        <div>
          {questions.map(([title, answer]) => (
            <details className="insight-disclosure" key={title}>
              <summary>{title}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
