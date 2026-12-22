import { useState, useRef, useEffect } from "react";
import { ArrowLeft, ArrowRight, Check, Droplets, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  useWorkspace as useDemo,
  useIsDemo,
  saveWorkspace,
} from "../data/workspace";
import { Modal } from "../demo/ui";
const skinTypes = [
  ["Combination", "A little oily here, a little dry there"],
  ["Dry", "Often tight or in need of comfort"],
  ["Oily", "Usually shiny, especially in the T-zone"],
  ["Normal", "Generally comfortable and balanced"],
  ["Sensitive", "Often reactive to products or changes"],
];
export default function Assessment({ onClose }: { onClose: () => void }) {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const draft = s.assessmentDraft;
  const [step, setStep] = useState(draft?.step ?? 0);
  const [skinType, setSkinType] = useState(draft?.skinType ?? s.skinType);
  const [concerns, setConcerns] = useState(draft?.concerns ?? s.concerns);
  const navigate = useNavigate();
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stage.current?.focus();
  }, [step]);
  function save(nextStep: number, type = skinType, focus = concerns) {
    s.setAssessmentDraft({ step: nextStep, skinType: type, concerns: focus });
    setStep(nextStep);
  }
  return (
    <Modal title="Your skin, in a few thoughtful steps" onClose={onClose}>
      <p className="assessment-intro">
        A self-reported profile, not a clinical assessment. No photo needed.
      </p>
      <details className="assessment-visual-guide">
        <summary>About this assessment</summary>
        <p>
          This questionnaire saves your own skin preferences and concerns. It
          does not inspect photographs, measure skin or diagnose conditions.
        </p>
      </details>
      <div className="assessment-progress">
        <span>0{step + 1} / 03</span>
        <progress aria-label="Assessment progress" value={step + 1} max={3} />
        <span>{["Understand", "Prioritise", "Make it yours"][step]}</span>
      </div>
      <div
        className="assessment-stage"
        ref={stage}
        tabIndex={-1}
        role="group"
        aria-label={`Assessment step ${step + 1} of 3`}
        key={step}
      >
        {step === 0 ? (
          <>
            <span className="stat-icon sage">
              <Droplets />
            </span>
            <h3>What feels most like your skin?</h3>
            <p>
              You know your skin best. Choose the closest fit — you can change
              it anytime.
            </p>
            <div className="assessment-options">
              {skinTypes.map(([type, caption]) => (
                <button
                  key={type}
                  className={skinType === type ? "selected" : ""}
                  aria-pressed={skinType === type}
                  onClick={() => {
                    setSkinType(type);
                    save(step, type);
                  }}
                >
                  <span>
                    <strong>{type}</strong>
                    <small>{caption}</small>
                  </span>
                  {skinType === type && <Check size={17} />}
                </button>
              ))}
            </div>
          </>
        ) : step === 1 ? (
          <>
            <span className="stat-icon peach">
              <Sparkles />
            </span>
            <h3>What would you like to focus on?</h3>
            <p>Choose the topics you’d like to explore in your care plan.</p>
            <div className="assessment-chips">
              {[
                "Hydration",
                "Uneven texture",
                "Breakouts",
                "Dullness",
                "Sensitivity",
                "Fine lines",
              ].map((c) => (
                <button
                  key={c}
                  aria-pressed={concerns.includes(c)}
                  className={concerns.includes(c) ? "selected" : ""}
                  onClick={() => {
                    const next = concerns.includes(c)
                      ? concerns.filter((x) => x !== c)
                      : [...concerns, c];
                    setConcerns(next);
                    save(step, skinType, next);
                  }}
                >
                  {concerns.includes(c) && <Check size={14} />} {c}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="assessment-summary">
              <span className="summary-flower">✳</span>
              <p className="eyebrow">YOUR STARTING POINT</p>
              <h3>
                {skinType} skin.
                <br />A routine that feels like you.
              </h3>
              <div className="tags">
                {concerns.length ? (
                  concerns.map((c) => <span key={c}>{c}</span>)
                ) : (
                  <span>A simple, gentle routine</span>
                )}
              </div>
            </div>
            <p>
              Your choices will update your profile and shape your suggested
              routine.
            </p>
            <div className="assessment-meaning">
              <h4>What your answers change</h4>
              <p>
                Your {skinType.toLowerCase()} preference shapes the texture
                suggestions in your care edit.{" "}
                {concerns.length
                  ? `${concerns.length} selected topics help prioritise the guidance you see.`
                  : "Your edit will focus on everyday routine basics."}{" "}
                This is your description of your skin, not an automated finding.
              </p>
            </div>
          </>
        )}
      </div>
      <div className="assessment-actions">
        <button
          className="text-link"
          disabled={step === 0}
          onClick={() => save(step - 1)}
        >
          <ArrowLeft size={15} />
          Back
        </button>
        {step < 2 ? (
          <button
            className="button primary"
            disabled={step === 0 && !skinType}
            onClick={() => save(step + 1)}
          >
            Continue
            <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="button primary"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              const profile = { name: s.name, skinType, concerns };
              if (
                await saveWorkspace("profile", profile, () =>
                  s.setProfile(profile),
                )
              ) {
                if (
                  await saveWorkspace("assessment", { draft: null }, () =>
                    s.setAssessmentDraft(null),
                  )
                ) {
                  onClose();
                  navigate("/recommendations");
                }
              } else
                setError(
                  "Your profile could not be saved. Your answers are still here; please try again.",
                );
              setSaving(false);
            }}
          >
            See my care edit
            <ArrowRight size={16} />
          </button>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <small className="assessment-note">
        {isDemo
          ? "Your draft stays on this device."
          : "Your draft is saved privately to your account."}{" "}
        You can change your answers anytime.
      </small>
    </Modal>
  );
}
