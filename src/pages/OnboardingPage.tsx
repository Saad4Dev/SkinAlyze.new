import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Check, Leaf } from "lucide-react";
import { useWorkspace, saveWorkspace } from "../data/workspace";
const types = [
  ["Combination", "Dry in some places, shiny in others"],
  ["Dry", "Often tight or in need of comfort"],
  ["Oily", "Usually shiny, especially in the T-zone"],
  ["Normal", "Generally comfortable and balanced"],
  ["Sensitive", "Often reactive to products or changes"],
];
const topics = [
  "Hydration",
  "Uneven texture",
  "Breakouts",
  "Dullness",
  "Sensitivity",
  "Fine lines",
];
export default function OnboardingPage() {
  const s = useWorkspace();
  const [step, setStep] = useState(s.assessmentDraft?.step ?? 0),
    [name, setName] = useState(s.name),
    [skinType, setType] = useState(s.assessmentDraft?.skinType || s.skinType),
    [concerns, setConcerns] = useState(
      s.assessmentDraft?.concerns ?? s.concerns,
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [complete, setComplete] = useState(false);
  async function advance() {
    setBusy(true);
    setError("");
    const profile = { name: name.trim(), skinType, concerns };
    if (step === 0 || step === 2) {
      if (
        !(await saveWorkspace("profile", profile, () => s.setProfile(profile)))
      ) {
        setError(
          "Your profile could not be saved. Your answers are still here.",
        );
        setBusy(false);
        return;
      }
    }
    const draft = step === 2 ? null : { step: step + 1, skinType, concerns };
    if (
      await saveWorkspace("assessment", { draft }, () =>
        s.setAssessmentDraft(draft),
      )
    ) {
      if (step === 2) setComplete(true);
      else setStep(step + 1);
    } else setError("Your answers could not be saved. Please try again.");
    setBusy(false);
  }
  return (
    <>
      <div className="onboarding-title">
        <p className="eyebrow">A PERSONAL BEGINNING</p>
        <h1>A profile as unique as you.</h1>
        <p>We start by listening. You can change every answer later.</p>
      </div>
      <section className="welcome-journey">
        <aside className="journey-portrait">
          <img
            src="/images/insight-portrait.webp"
            alt=""
            width="900"
            height="600"
          />
          <div>
            <Leaf size={25} />
            <h2>
              Your skin.
              <br />
              <em>Your own pace.</em>
            </h2>
            <p>
              Self-reported preferences. No diagnosis, no score, no photographs
              required.
            </p>
          </div>
        </aside>
        <div className="journey-form">
          <nav className="journey-steps" aria-label="Onboarding steps">
            {["Your starting point", "Your focus", "Your care edit"].map(
              (label, i) => (
                <span
                  className={
                    i === step
                      ? "current"
                      : i < step || complete
                        ? "complete"
                        : ""
                  }
                  key={label}
                >
                  <b>{i < step || complete ? <Check size={13} /> : i + 1}</b>
                  {label}
                </span>
              ),
            )}
          </nav>
          {complete ? (
            <div className="journey-finish">
              <span className="finish-seal">
                <Check size={32} />
              </span>
              <p className="eyebrow">YOUR PROFILE IS SAVED</p>
              <h2>
                Welcome to a little
                <br />
                <em>more you.</em>
              </h2>
              <p>
                {name}, your {skinType.toLowerCase()} profile is ready. Your
                workspace begins with your own observations.
              </p>
              <Link className="button primary" to="/">
                Continue to your workspace
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                void advance();
              }}
            >
              <p className="eyebrow">STEP {step + 1} OF 3</p>
              <h2>
                {
                  [
                    "Tell us what feels like you.",
                    "What would you like to notice?",
                    "A starting point, thoughtfully yours.",
                  ][step]
                }
              </h2>
              {step === 0 ? (
                <>
                  <label>
                    Your name
                    <input
                      required
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                    />
                  </label>
                  <fieldset>
                    <legend>Choose the closest skin type</legend>
                    <div className="journey-type-options">
                      {types.map(([type, caption]) => (
                        <button
                          type="button"
                          key={type}
                          aria-label={type}
                          aria-pressed={skinType === type}
                          className={skinType === type ? "selected" : ""}
                          onClick={() => setType(type)}
                        >
                          <span>
                            <strong>{type}</strong>
                            <small>{caption}</small>
                          </span>
                          {skinType === type && <Check size={17} />}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              ) : step === 1 ? (
                <>
                  <p>
                    Pick the topics that matter to you. There is no right
                    number.
                  </p>
                  <div className="journey-concerns">
                    {topics.map((topic) => (
                      <label
                        key={topic}
                        className={concerns.includes(topic) ? "selected" : ""}
                      >
                        <input
                          type="checkbox"
                          checked={concerns.includes(topic)}
                          onChange={() =>
                            setConcerns(
                              concerns.includes(topic)
                                ? concerns.filter((c) => c !== topic)
                                : [...concerns, topic],
                            )
                          }
                        />
                        {topic}
                      </label>
                    ))}
                  </div>
                </>
              ) : (
                <div className="journey-review">
                  <span className="review-type">{skinType}</span>
                  <h3>{name}’s care journal</h3>
                  <div className="tags">
                    {(concerns.length ? concerns : ["Everyday care"]).map(
                      (c) => (
                        <span key={c}>{c}</span>
                      ),
                    )}
                  </div>
                  <p>
                    Your choices help organise your care guidance. Next, add the
                    products you actually use and note how your day feels.
                  </p>
                </div>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <div className="journey-actions">
                {step > 0 ? (
                  <button
                    className="text-link"
                    type="button"
                    disabled={busy}
                    onClick={() => setStep(step - 1)}
                  >
                    <ArrowLeft size={16} />
                    Back
                  </button>
                ) : (
                  <Link className="text-link" to="/">
                    I’ll explore first
                  </Link>
                )}
                <button
                  className="button primary"
                  disabled={busy || !skinType || !name.trim()}
                >
                  {busy ? "Saving…" : step === 2 ? "Save profile" : "Continue"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
