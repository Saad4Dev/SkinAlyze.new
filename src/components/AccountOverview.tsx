import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Plus, Camera } from "lucide-react";
import { useWorkspace } from "../data/workspace";
import { today } from "../demo/store";
import { PageHeading } from "../demo/ui";
import BeautyExplorer from "./BeautyExplorer";
import RoutineChecklist from "./RoutineChecklist";
import JournalChart from "./JournalChart";
import HabitInsights from "./HabitInsights";
export default function AccountOverview() {
  const s = useWorkspace(),
    loggedToday = s.logs.some((l) => l.date === today()),
    recent = s.logs[0];
  const steps = [
    {
      label: "Set your skin preferences",
      detail: s.skinType || "Choose a skin type and concerns",
      to: "/onboarding",
      done: !!s.skinType,
    },
    {
      label: "Save a journal entry",
      detail: `${s.logs.length} entries saved`,
      to: "/daily-log",
      done: s.logs.length > 0,
    },
    {
      label: "Add your products",
      detail: `${s.products.length} products on your shelf`,
      to: "/products",
      done: s.products.length > 0,
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow=""
        title={`Good to see you, ${s.name.split(" ")[0]}.`}
        description="Your journal, routine and recent trends."
        action={
          <Link className="button primary" to="/daily-log">
            {loggedToday ? "Review today’s check-in" : "Daily check-in"}
            <ArrowUpRight size={16} />
          </Link>
        }
      />
      <div className="overview-workspace">
        <div className="overview-primary">
          <HabitInsights />
          <JournalChart logs={s.logs} ranges />
          <div className="overview-bottom">
            <RoutineChecklist />
            <section className="panel overview-history">
              <div className="panel-heading">
                <h2>Recent activity</h2>
                <Link className="text-link" to="/analytics">
                  View history
                  <ArrowUpRight size={14} />
                </Link>
              </div>
              {s.logs.length ? (
                s.logs.slice(0, 3).map((l) => (
                  <Link
                    className="activity-event"
                    key={l.date}
                    to={`/daily-log?date=${l.date}`}
                  >
                    <span className="event-dot" />
                    <div>
                      <strong>{l.condition}</strong>
                      <small>
                        {l.date} · {l.water} glasses · {l.sleep}h sleep
                      </small>
                    </div>
                    <ArrowUpRight size={14} />
                  </Link>
                ))
              ) : (
                <p className="compact-empty">
                  No journal entries yet. Your first check-in starts your
                  history.
                </p>
              )}
              <div className="overview-goal-summary">
                <strong>
                  {s.goals.filter((g) => g.current >= g.target).length} /{" "}
                  {s.goals.length}
                </strong>
                <span>goals completed</span>
                <Link className="text-link" to="/goals">
                  Manage goals
                </Link>
              </div>
            </section>
          </div>
        </div>
        <aside className="overview-aside">
          <BeautyExplorer compact />
          <div className="overview-actions">
            <Link to="/analysis">
              <Camera size={16} />
              Save a reflection
              <ArrowUpRight size={14} />
            </Link>
            <Link to="/products">
              <Plus size={16} />
              Manage products
              <ArrowUpRight size={14} />
            </Link>
            <Link to="/recommendations">
              Your care guidance
              <ArrowUpRight size={14} />
            </Link>
          </div>
          {steps.some((step) => !step.done) && (
            <section className="setup-checklist">
              <h2>Your first few steps</h2>
              <p>{steps.filter((step) => step.done).length} of 3 complete</p>
              {steps.map((step) => (
                <Link key={step.to} to={step.to}>
                  <span className={step.done ? "setup-done" : ""}>
                    {step.done ? <Check size={13} /> : <Plus size={13} />}
                  </span>
                  <div>
                    <strong>{step.label}</strong>
                    <small>{step.detail}</small>
                  </div>
                </Link>
              ))}
            </section>
          )}
          {recent && (
            <div className="last-check-in">
              <span>Latest check-in</span>
              <strong>{recent.date}</strong>
              <p>
                {recent.notes ||
                  `${recent.condition} · ${recent.stress} stress`}
              </p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
