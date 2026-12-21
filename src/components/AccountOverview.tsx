import { Link } from "react-router-dom";
import { useState } from "react";
import { Check, ArrowUpRight, Sun, Moon } from "lucide-react";
import { useAccount } from "../data/accountStore";
import { today } from "../demo/store";
import { PageHeading, SectionLink } from "../demo/ui";
import ActivitySummary from "./ActivitySummary";
export default function AccountOverview() {
  const s = useAccount();
  const [period, setPeriod] = useState<"Morning" | "Evening">("Morning");
  const recent = s.logs[0];
  const checked = s.routineDate === today() ? s.routine : {};
  const products = s.products.filter(
    (p) => p.active && (period === "Morning" || p.category !== "Sunscreen"),
  );
  return (
    <>
      <PageHeading
        eyebrow="YOUR DAILY DOSE OF SELF-CARE"
        title={`Good to see you, ${s.name.split(" ")[0]}.`}
        description="Your observations. Your habits. Your own starting point."
        action={
          <Link className="button primary" to="/daily-log">
            Daily check-in <ArrowUpRight size={16} />
          </Link>
        }
      />
      {!s.skinType && (
        <section className="soft-panel">
          <h2>Make this space yours.</h2>
          <p>
            Complete your skin profile to personalise your care guidance. Your
            new account starts with your own records.
          </p>
          <Link className="button primary" to="/onboarding">
            Complete skin profile
          </Link>
        </section>
      )}
      <div className="stats-row">
        {[
          ["Journal entries", s.logs.length],
          ["Products on your shelf", s.products.length],
          [
            "Goals complete",
            `${s.goals.filter((g) => g.current >= g.target).length} / ${s.goals.length}`,
          ],
          [
            "Water today",
            `${s.logs.find((l) => l.date === today())?.water ?? "—"} glasses`,
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
              <span>From your saved records</span>
            </div>
          </div>
        ))}
      </div>
      <div className="two-col">
        <section className="panel">
          <p className="eyebrow">YOUR SKIN, IN YOUR WORDS</p>
          <h2>
            {recent ? recent.condition : "Your first chapter starts here."}
          </h2>
          <p>
            {recent
              ? `Your latest observation · ${recent.date}`
              : "Record how your skin feels to begin your history."}
          </p>
          {recent?.notes && <p>{recent.notes}</p>}
          <p className="muted">
            Self-reported observations are not diagnostic scores. No image
            analysis model evaluates your skin.
          </p>
          <SectionLink to="/analytics">See your history</SectionLink>
        </section>
        <section className="panel routine-panel">
          <div className="panel-heading">
            <h2>Your daily ritual</h2>
            <span>
              {products.filter((p) => checked[period + p.id]).length}/
              {products.length}
            </span>
          </div>
          <div className="segmented">
            {(["Morning", "Evening"] as const).map((p) => (
              <button
                key={p}
                className={period === p ? "selected" : ""}
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
              >
                {p === "Morning" ? <Sun size={16} /> : <Moon size={16} />} {p}
              </button>
            ))}
          </div>
          <div className="routine-list">
            {products.length ? (
              products.map((p, i) => (
                <button
                  className={`routine-step ${checked[period + p.id] ? "done" : ""}`}
                  key={p.id}
                  aria-pressed={!!checked[period + p.id]}
                  onClick={() => s.toggleRoutine(period + p.id)}
                >
                  <span className="step-number">{i + 1}</span>
                  <span>
                    <strong>{p.category}</strong>
                    <small>{p.name}</small>
                  </span>
                  <span className="checkbox">
                    {checked[period + p.id] && <Check size={13} />}
                  </span>
                </button>
              ))
            ) : (
              <p>Add your own products to build your ritual.</p>
            )}
          </div>
          <SectionLink to="/products">Manage your products</SectionLink>
        </section>
      </div>
      <ActivitySummary />
      <section className="soft-panel">
        <h2>A little guidance, based on your records.</h2>
        <p>
          Rules use your skin concerns, product shelf, goals and recent
          lifestyle entries. No paid AI service is required.
        </p>
        <SectionLink to="/recommendations">Open your care edit</SectionLink>
      </section>
    </>
  );
}
