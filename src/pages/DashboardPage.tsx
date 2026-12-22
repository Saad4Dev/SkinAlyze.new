import AccountOverview from "../components/AccountOverview";
import { useIsDemo } from "../data/workspace";
import { SkinMetricCard } from "../components/SkinMetricCard";
import { skinMetrics, profileFocus, SAMPLE_SCORE } from "../demo/skinInsights";
import { useState, CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ScanFace,
  Sparkles,
  Sun,
  Moon,
  Check,
  Droplets,
  Flame,
  TrendingUp,
  Leaf,
  Plus,
  CalendarDays,
} from "lucide-react";
import { useWorkspace as useDemo, today, logScore } from "../data/workspace";
import { PageHeading, SectionLink } from "../demo/ui";
import FacialStudio from "../components/FacialStudio";
import Assessment from "../components/Assessment";
import {
  AnimatedNumber,
  AnimatedProgress,
  ScoreNumber,
  useAnimatedValue,
} from "../demo/motion";
import { usePreference } from "../demo/preferences";
import Trend from "../demo/Trend";
import { routineProducts } from "../lib/workspaceInsights";
export default function DashboardPage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [assessment, setAssessment] = useState(false);
  const [period, setPeriod] = usePreference(
    "ritual-period",
    ["Morning", "Evening"],
    "Morning",
  );
  const [range, setRange] = usePreference("overview-period", [7, 14], 14);
  const checked = s.routineDate === today() ? s.routine : {};
  const products = routineProducts(s.products, s.preferences, period);
  const done = products.filter((x) => checked[period + x.id]).length;
  const score = s.logs.length ? logScore(s.logs[0].condition) : SAMPLE_SCORE;
  const recent = s.analyses[0];
  const focus = profileFocus(s.concerns);
  const displayedScore = useAnimatedValue(score);
  if (!isDemo) return <AccountOverview />;
  return (
    <>
      <PageHeading
        eyebrow="YOUR DAILY DOSE OF SELF-CARE"
        title={`Good to see you, ${s.name.split(" ")[0]}.`}
        description="A little consistency today. Healthier-looking skin tomorrow."
        action={
          <Link className="button primary" to="/analysis">
            <ScanFace size={17} />
            New skin analysis
            <ArrowUpRight size={16} />
          </Link>
        }
      />
      {assessment && <Assessment onClose={() => setAssessment(false)} />}
      <div className="dashboard-grid">
        <section className="hero-card editorial-hero">
          <div className="hero-copy">
            <span className="tag">
              <Sparkles size={13} />
              YOUR SKIN, UNDERSTOOD
            </span>
            <h2>
              Good skin starts <br />
              with knowing yours.
            </h2>
            <p>
              Discover your skin’s story and build a routine that feels like
              you.
            </p>
            <Link to="/analysis" className="button dark">
              Explore your skin
              <ArrowRight size={17} />
            </Link>
            <small>
              <span className="tiny-dot" /> Private by design. Personal by
              nature.
            </small>
          </div>
          <div className="hero-portrait">
            <FacialStudio compact />
          </div>
        </section>
        <section className="score-card">
          <div className="panel-heading">
            <span>YOUR SKIN AT A GLANCE</span>
            <Leaf size={18} />
          </div>
          <div
            className="score-ring"
            style={{ "--score": `${displayedScore}%` } as CSSProperties}
          >
            <div>
              <strong>
                <ScoreNumber value={score} displayed={displayedScore} />
                <small>/100</small>
              </strong>
              <span>
                {s.logs.length ? "Journal-based score" : "Sample skin score"}
              </span>
            </div>
          </div>
          <div className="score-caption">
            <span className="tag">
              {s.logs.length ? "From your journal" : "Illustrative baseline"}
            </span>
            <p>Small steps. A beautiful journey.</p>
          </div>
          <SectionLink to="/analytics">See your insights</SectionLink>
        </section>
      </div>
      <div className="stats-row">
        <div>
          <span className="stat-icon peach">
            <Flame />
          </span>
          <div>
            <small>Journal entries</small>
            <strong>
              <AnimatedNumber value={s.logs.length} />
              <em>days tracked</em>
            </strong>
            <span>Your check-in history</span>
          </div>
        </div>
        <div>
          <span className="stat-icon sage">
            <Check />
          </span>
          <div>
            <small>Morning routine</small>
            <strong>
              <AnimatedNumber
                value={
                  routineProducts(s.products, s.preferences, "Morning").filter(
                    (x) => checked["Morning" + x.id],
                  ).length
                }
              />
              <em>
                / {routineProducts(s.products, s.preferences, "Morning").length}{" "}
                steps
              </em>
            </strong>
            <span>Make a little time for you</span>
          </div>
        </div>
        <div>
          <span className="stat-icon lilac">
            <TrendingUp />
          </span>
          <div>
            <small>Skin goals</small>
            <strong>
              <AnimatedNumber
                value={s.goals.filter((x) => x.current >= x.target).length}
              />
              <em>/ {s.goals.length} complete</em>
            </strong>
            <span>Progress at your own pace</span>
          </div>
        </div>
        <div>
          <span className="stat-icon blue">
            <Droplets />
          </span>
          <div>
            <small>Today’s hydration</small>
            <strong>
              <AnimatedNumber
                value={s.logs.find((x) => x.date === today())?.water || 0}
              />
              <em>glasses</em>
            </strong>
            <Link className="text-link" to="/daily-log">
              Add a check-in <Plus size={12} />
            </Link>
          </div>
        </div>
      </div>
      <div className="two-col">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">THE BIGGER PICTURE</p>
              <h2>Your skin journey</h2>
            </div>
            <select
              aria-label="Chart period"
              value={range}
              onChange={(e) => setRange(+e.target.value)}
            >
              <option value={14}>Last 14 points</option>
              <option value={7}>Last 7 points</option>
            </select>
          </div>
          <div className="chart-summary">
            <strong>
              {score}
              <small>/100</small>
            </strong>
            <span>
              <i />
              Illustrative score + journal check-ins
            </span>
          </div>
          <Trend period={range} />
          <p className="chart-footnote">
            Sample history helps you explore. New journal entries add your
            check-ins.
          </p>
        </section>
        <section
          className={`panel routine-panel ${done === products.length && products.length ? "ritual-complete" : ""}`}
        >
          <div className="panel-heading">
            <div>
              <p className="eyebrow">A MOMENT FOR YOURSELF</p>
              <h2>Your daily ritual</h2>
            </div>
            <span className="muted">
              {done}/{products.length}
            </span>
          </div>
          <div
            className="segmented"
            role="group"
            aria-label="Routine time of day"
          >
            {["Morning", "Evening"].map((p) => (
              <button
                key={p}
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={period === p ? "selected" : ""}
              >
                {p === "Morning" ? <Sun size={15} /> : <Moon size={15} />} {p}
              </button>
            ))}
          </div>
          <div className="ritual-progress">
            <AnimatedProgress
              label={`${period} ritual completion`}
              max={Math.max(products.length, 1)}
              value={done}
            />
            <span role="status">
              {done === products.length && products.length
                ? "Your moment of care, complete. ✧"
                : `${products.length - done} little steps to your daily reset`}
            </span>
          </div>
          <div className="routine-list">
            {products.length ? (
              products.map((p, i) => (
                <button
                  key={p.id}
                  className={`routine-step ${checked[period + p.id] ? "done" : ""}`}
                  onClick={() => s.toggleRoutine(period + p.id)}
                  aria-pressed={!!checked[period + p.id]}
                >
                  <span className="step-number">0{i + 1}</span>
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
              <p>Add an active product to start your ritual.</p>
            )}
          </div>
          <SectionLink to="/products">Manage your products</SectionLink>
        </section>
      </div>
      <div className="two-col overview-detail-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">SAMPLE INSIGHTS</p>
              <h2>Inside the skin report</h2>
            </div>
            <ScanFace size={20} />
          </div>
          <p className="muted">
            {recent
              ? `Last simulated analysis · ${new Date(recent.date).toLocaleDateString()} · ${recent.score}/100`
              : "Illustrative scores from the sample profile."}
          </p>
          <div className="skin-metric-grid">
            {skinMetrics.map((metric) => (
              <SkinMetricCard key={metric.label} metric={metric} />
            ))}
          </div>
          <SectionLink to="/analysis">
            {recent ? "View analysis history" : "Explore sample analysis"}
          </SectionLink>
        </section>
        <section className="soft-panel overview-focus">
          <p className="eyebrow">TODAY’S FOCUS · {s.skinType.toUpperCase()}</p>
          <h2>{focus.label}</h2>
          <p>{focus.next}</p>
          <div className="overview-quick-links">
            <SectionLink to="/daily-log">Record a skin check-in</SectionLink>
            <SectionLink to="/recommendations">Open your care plan</SectionLink>
          </div>
          {s.logs.length >= 2 && (
            <p className="muted">
              Last two check-ins: {s.logs[1].condition} → {s.logs[0].condition}.
            </p>
          )}
        </section>
      </div>
      <section className="assessment-invitation">
        <div className="invitation-art">
          <Sparkles size={28} />
        </div>
        <div>
          <p className="eyebrow">A MORE PERSONAL STARTING POINT</p>
          <h2>Let’s get to know your skin.</h2>
          <p>
            A three-step reflection to shape your care edit. No photo or account
            needed.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => setAssessment(true)}
        >
          {s.assessmentDraft ? "Continue assessment" : "Find my skin profile"}
          <ArrowRight size={16} />
        </button>
      </section>
      <div className="two-col bottom-grid">
        <section className="insight-card">
          <div className="insight-icon">
            <Sparkles size={22} />
          </div>
          <div>
            <p className="eyebrow">A LITTLE INSIGHT, JUST FOR YOU</p>
            <h3>Consistency is your best ingredient.</h3>
            <p>
              Get a simple, thoughtful routine inspired by your skin profile.
            </p>
            <SectionLink to="/recommendations">
              Explore your recommendations
            </SectionLink>
          </div>
        </section>
        <Link to="/daily-log" className="journal-card">
          <CalendarDays size={25} />
          <div>
            <h3>How is your skin feeling?</h3>
            <p>A one-minute check-in can go a long way.</p>
          </div>
          <span className="round-arrow">
            <ArrowUpRight size={20} />
          </span>
        </Link>
      </div>
    </>
  );
}
