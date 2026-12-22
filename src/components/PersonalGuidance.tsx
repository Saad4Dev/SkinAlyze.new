import { useEffect, useState } from "react";
import { useAccount, accountRequest, type Rule } from "../data/accountStore";
import LoadingSkeleton from "./LoadingSkeleton";
import { RuleCards } from "../pages/AccountAnalysisPage";
export default function PersonalGuidance() {
  const s = useAccount();
  const [items, setItems] = useState<Rule[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const fingerprint = JSON.stringify([
    s.skinType,
    s.concerns,
    s.logs,
    s.goals,
    s.products,
  ]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    accountRequest<{ items: Rule[] }>("recommendations")
      .then((data) => {
        if (active) setItems(data.items);
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Guidance could not load.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fingerprint, attempt]);
  return (
    <section className="panel personal-guidance">
      <p className="eyebrow">PERSONALISED FROM YOUR RECORDS</p>
      <h2>Your care guidance</h2>
      <p>
        Every suggestion has a reason. These are educational prompts from your
        own records, not a diagnosis or a treatment plan.
      </p>
      <div className="guidance-sources">
        <span>{s.skinType || "Skin type not set"}</span>
        <span>{s.concerns.length} selected concerns</span>
        <span>{s.products.filter((p) => p.active).length} active products</span>
        <span>{s.logs.length} journal entries</span>
      </div>
      {loading ? (
        <LoadingSkeleton compact />
      ) : error ? (
        <>
          <p role="alert" className="error">
            {error}
          </p>
          <button
            className="button secondary"
            onClick={() => setAttempt((a) => a + 1)}
          >
            Try again
          </button>
          <p>
            While the service is unavailable, keep care simple and follow
            product labels. Consult a qualified professional for persistent
            concerns.
          </p>
        </>
      ) : (
        <RuleCards items={items} />
      )}
      <details className="guidance-method">
        <summary>How this guidance is created</summary>
        <p>
          Simple rules consider your selected concerns, skin profile, shelf,
          goals and recent lifestyle records. Photos are not evaluated. Guidance
          updates when those inputs change; no external AI service receives your
          information.
        </p>
      </details>
    </section>
  );
}
