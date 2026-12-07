import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ScanFace,
  CalendarDays,
  FlaskConical,
  Sparkles,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Modal } from "../demo/ui";
const stops = [
  {
    path: "/",
    title: "A calmer home for your skincare",
    caption:
      "See your daily ritual, journal activity, and illustrative skin trend in one place. There is no registration or backend to wait for.",
    icon: Sparkles,
    number: "01",
    label: "Your overview",
  },
  {
    path: "/daily-log",
    title: "Make room for a one-minute check-in",
    caption:
      "Notice how your skin feels, record everyday habits, and revisit any date. Entries stay in this browser and update your insights.",
    icon: CalendarDays,
    number: "02",
    label: "Your journal",
  },
  {
    path: "/products",
    title: "Build a shelf with intention",
    caption:
      "Add your own products, pause an essential, or refine its details. Active products automatically become steps in your daily ritual.",
    icon: FlaskConical,
    number: "03",
    label: "Your essentials",
  },
  {
    path: "/analysis",
    title: "Explore the skin analysis experience",
    caption:
      "Try the sample profile, watch the simulated scan, and explore the face map. Every result is illustrative; photos are never uploaded.",
    icon: ScanFace,
    number: "04",
    label: "Your skin explorer",
  },
];
export default function Walkthrough({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stage.current?.focus();
  }, [step]);
  const item = stops[step];
  const Icon = item.icon;
  function go(next: number) {
    setStep(next);
    navigate(stops[next].path);
  }
  return (
    <Modal title="A little look around" onClose={onClose}>
      <div
        className="tour-stage"
        ref={stage}
        tabIndex={-1}
        role="group"
        aria-label={`Tour stop ${step + 1} of 4`}
        key={step}
      >
        <div className="tour-orbit">
          <Icon size={40} />
          <span>{item.number}</span>
        </div>
        <p className="eyebrow">{item.label.toUpperCase()}</p>
        <h3>{item.title}</h3>
        <p>{item.caption}</p>
      </div>
      <div className="tour-dots" role="group" aria-label="Walkthrough steps">
        {stops.map((stop, i) => (
          <button
            key={stop.path}
            aria-label={`Tour step ${i + 1}: ${stop.label}`}
            aria-pressed={step === i}
            onClick={() => go(i)}
          />
        ))}
      </div>
      <div className="assessment-actions">
        <button
          className="text-link"
          disabled={step === 0}
          onClick={() => go(step - 1)}
        >
          <ArrowLeft size={15} />
          Previous
        </button>
        {step < 3 ? (
          <button className="button primary" onClick={() => go(step + 1)}>
            Next stop
            <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="button primary"
            onClick={() => {
              navigate("/analysis");
              onClose();
            }}
          >
            Try the skin explorer
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </Modal>
  );
}
