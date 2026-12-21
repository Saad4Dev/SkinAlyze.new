import { useEffect, useState } from "react";
import { useAccount, accountRequest, type Rule } from "../data/accountStore";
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
    <section className="panel">
      <p className="eyebrow">PERSONALISED FROM YOUR RECORDS</p>
      <h2>Your care guidance</h2>
      <p>
        Rule-based education, not medical advice. No image diagnosis or external
        AI service is used. Results are cached for up to 24 hours and refresh
        when relevant records change.
      </p>
      {loading ? (
        <p role="status">Preparing your guidance…</p>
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
    </section>
  );
}
