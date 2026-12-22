import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  Droplets,
  Flame,
  BookOpen,
  Sparkles,
  Target,
} from "lucide-react";
import { useAccount } from "../data/accountStore";
import { today } from "../demo/store";
import { PageHeading, SectionLink } from "../demo/ui";
import ActivitySummary from "./ActivitySummary";
import RoutineChecklist from "./RoutineChecklist";
import JournalChart from "./JournalChart";
import { journalStreak, recentLogs } from "../lib/workspaceInsights";
export default function AccountOverview() {
  const s = useAccount();
  const recent = s.logs[0];
  const loggedToday = s.logs.find((l) => l.date === today());
  const steps = [
    {
      label: "Find your starting point",
      detail: "A skin profile, in your own words.",
      to: "/onboarding",
      done: !!s.skinType,
    },
    {
      label: "Make your first observation",
      detail: "Check in with your skin and your day.",
      to: "/daily-log",
      done: s.logs.length > 0,
    },
    {
      label: "Build a shelf that makes sense",
      detail: "Add what you use, then set a schedule.",
      to: "/products",
      done: s.products.length > 0,
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="YOUR DAILY DOSE OF SELF-CARE"
        title={`Good to see you, ${s.name.split(" ")[0]}.`}
        description="A quieter kind of progress. Built around your real life."
        action={
          <Link className="button primary" to="/daily-log">
            {loggedToday ? "Review today’s check-in" : "Daily check-in"}
            <ArrowUpRight size={16} />
          </Link>
        }
      />
      <div className="account-opening">
        <section className="studio-cover">
          <div className="studio-cover-copy">
            <span className="tag">YOUR EVERYDAY, WITH INTENTION</span>
            <h2>
              A little care.
              <br />
              <em>A rhythm of your own.</em>
            </h2>
            <p>
              {loggedToday
                ? "You’ve made time for yourself today. Your journal and ritual are here whenever you need them."
                : "Notice how you feel. Keep what works. Give your habits a place to grow."}
            </p>
            <Link
              className="button dark"
              to={s.skinType ? "/analysis" : "/onboarding"}
            >
              {s.skinType ? "Save a skin reflection" : "Complete skin profile"}
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <img
            src="/images/skincare-still-life.webp"
            alt=""
            width="900"
            height="600"
            fetchPriority="high"
          />
        </section>
        <section className="panel today-note">
          <p className="eyebrow">YOUR LATEST FIELD NOTE</p>
          <BookOpen size={25} />
          <h2>{recent?.condition || "A blank page. An open beginning."}</h2>
          <p>
            {recent
              ? `Observed ${new Date(recent.date + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
              : "Your account begins with your observations. There’s nothing to catch up with."}
          </p>
          {recent?.notes && <blockquote>{recent.notes}</blockquote>}
          <SectionLink to="/daily-log">
            {recent ? "Return to your journal" : "Write your first note"}
          </SectionLink>
        </section>
      </div>
      <div className="stats-row studio-stats">
        {[
          {
            icon: BookOpen,
            label: "Journal entries",
            value: s.logs.length,
            caption: "Moments you’ve noticed",
          },
          {
            icon: Flame,
            label: "Current journal streak",
            value: journalStreak(s.logs),
            caption: "Consecutive days · no pressure",
          },
          {
            icon: Droplets,
            label: "Water today",
            value: loggedToday ? `${loggedToday.water} glasses` : "Not logged",
            caption: "Your own reported intake",
          },
          {
            icon: Target,
            label: "Goals complete",
            value: `${s.goals.filter((g) => g.current >= g.target).length} / ${s.goals.length}`,
            caption: "Small intentions, made real",
          },
        ].map(({ icon: Icon, label, value, caption }) => (
          <div key={label}>
            <span className="stat-icon sage">
              <Icon size={20} />
            </span>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
              <span>{caption}</span>
            </div>
          </div>
        ))}
      </div>
      {steps.some((step) => !step.done) && (
        <section className="panel starting-points">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MAKE YOURSELF AT HOME</p>
              <h2>Your first few steps</h2>
            </div>
            <span className="tag">
              {steps.filter((step) => step.done).length} of {steps.length}{" "}
              complete
            </span>
          </div>
          <div className="starting-grid">
            {steps.map((step, i) => (
              <Link
                key={step.to}
                to={step.to}
                className={
                  step.done ? "starting-step completed" : "starting-step"
                }
              >
                <span>{step.done ? <Check size={17} /> : `0${i + 1}`}</span>
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="overview-middle">
        <JournalChart logs={recentLogs(s.logs, 14)} />
        <RoutineChecklist />
      </div>
      <ActivitySummary />
      <section className="care-invitation">
        <img
          src="/images/barrier-care.webp"
          alt=""
          loading="lazy"
          width="900"
          height="600"
        />
        <div>
          <p className="eyebrow">
            <Sparkles size={14} /> YOUR NEXT THOUGHTFUL STEP
          </p>
          <h2>Guidance with a reason behind it.</h2>
          <p>
            Your concerns, shelf and journal inform simple care suggestions. No
            skin scores, image diagnosis or promises.
          </p>
          <SectionLink to="/recommendations">
            Explore your care edit
          </SectionLink>
        </div>
      </section>
    </>
  );
}
