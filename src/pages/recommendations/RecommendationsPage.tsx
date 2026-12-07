import { useState } from "react";
import { Bookmark, Check, Sun, Moon, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useDemo } from "../../demo/store";
import { DemoNotice, PageHeading } from "../../demo/ui";
export default function RecommendationsPage() {
  const s = useDemo();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  function ask() {
    const q = question.toLowerCase();
    setAnswer(
      /pain|bleed|mole|cancer|rash|diagnos/.test(q)
        ? "This demo cannot evaluate symptoms or identify conditions. Please speak with a qualified healthcare professional about new, persistent, or worrying skin changes."
        : /sun|spf/.test(q)
          ? "Demo guide: explore a broad spectrum SPF 30+ sunscreen, follow its label, and reapply as directed. Your personal needs may vary."
          : /dry|hydrat|moistur/.test(q)
            ? "Demo guide: a simple, fragrance-free moisturiser can be a useful starting point to explore. Patch test new products and stop if irritation occurs."
            : /serum|active|retinol|acid/.test(q)
              ? "Demo guide: keep active ingredients simple. Introduce one change at a time and follow product instructions. A professional can help choose a routine for your skin."
              : "Demo guide: begin with gentle cleansing, moisturising, and daytime sun protection. Keep a journal of how your skin feels and seek professional advice for persistent concerns.",
    );
  }

  const [week, setWeek] = useState(1);
  const [period, setPeriod] = useState("Morning");
  const plans = [
    {
      title: "Start with the essentials",
      focus: "A simple baseline for your daily ritual.",
      tip: "Introduce one product at a time and give your routine room to settle.",
    },
    {
      title: "Find your rhythm",
      focus: "Repeat what feels comfortable and manageable.",
      tip: "Use your journal to note how your skin feels. Pause products that irritate.",
    },
    {
      title: "Listen to your skin",
      focus: "Reflect on your habits and keep things gentle.",
      tip: "Consistency takes time. Avoid adding multiple new active ingredients together.",
    },
    {
      title: "Make it your own",
      focus: "Keep the essentials that work for your lifestyle.",
      tip: "Review your journal. Seek qualified advice for persistent changes or discomfort.",
    },
  ];
  const steps =
    period === "Morning"
      ? ["Gentle cleanse", "Moisturise", "Broad spectrum SPF 30+"]
      : ["Gentle cleanse", "Moisturise"];
  const cards = [
    {
      id: "barrier",
      title: "A softer approach to your barrier",
      category: "ROUTINE NOTE",
      text: `For your ${s.skinType.toLowerCase()} profile, explore a simple cleanser and moisturiser routine. ${s.skinType === "Dry" ? "Look for a richer, fragrance-free moisturiser." : s.skinType === "Oily" ? "A lightweight moisturiser may feel more comfortable." : "Choose textures that feel comfortable on your skin."}`,
    },
    {
      id: "sun",
      title: "Your everyday sunshine essential",
      category: "DAILY HABIT",
      text: "Make broad spectrum sunscreen part of your morning routine. Follow the product label and reapply as directed.",
    },
    {
      id: "slow",
      title: "Let your routine breathe",
      category: "LESS, BUT BETTER",
      text: "More products do not always mean better results. Start simply, patch test, and stop if irritation occurs.",
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="CARE THAT FEELS LIKE YOU"
        title="A little guidance. A little glow."
        description={`An illustrative routine inspired by your ${s.skinType.toLowerCase()} profile.`}
        action={
          <Link className="button secondary" to="/profile">
            Refine skin profile
            <ArrowRight size={16} />
          </Link>
        }
      />
      <DemoNotice />
      <section className="recommendation-banner">
        <Sparkles size={28} />
        <div>
          <p className="eyebrow">YOUR FOUR-WEEK DEMO PLAN</p>
          <h2>A thoughtful routine, one week at a time.</h2>
          <p>
            Template-based guidance for exploring the product. No AI model or
            medical evaluation is used.
          </p>
        </div>
      </section>
      <div className="week-tabs" role="group" aria-label="Plan week">
        {plans.map((_, i) => (
          <button
            className={week === i + 1 ? "active" : ""}
            key={i}
            aria-pressed={week === i + 1}
            onClick={() => setWeek(i + 1)}
          >
            Week 0{i + 1}
            <span>
              {
                [
                  "Build a base",
                  "Stay consistent",
                  "Reflect & refine",
                  "Keep growing",
                ][i]
              }
            </span>
          </button>
        ))}
      </div>
      <div className="two-col">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">WEEK 0{week}</p>
              <h2>{plans[week - 1].title}</h2>
            </div>
            <span className="tag">{s.skinType}</span>
          </div>
          <p>{plans[week - 1].focus}</p>
          <div className="segmented">
            {["Morning", "Evening"].map((p) => (
              <button
                key={p}
                className={period === p ? "selected" : ""}
                onClick={() => setPeriod(p)}
              >
                {p === "Morning" ? <Sun size={16} /> : <Moon size={16} />} {p}
              </button>
            ))}
          </div>
          {steps.map((step, i) => (
            <div className="routine-step" key={step}>
              <span className="step-number">0{i + 1}</span>
              <span>
                <strong>{step}</strong>
                <small>
                  {
                    [
                      "Use products according to their labels",
                      "Choose a texture that feels comfortable",
                      "Reapply as directed, especially outdoors",
                    ][i]
                  }
                </small>
              </span>
            </div>
          ))}
        </section>
        <section className="soft-panel">
          <p className="eyebrow">YOUR FOCUS THIS WEEK</p>
          <h2>
            Small habits.
            <br />
            Lasting intention.
          </h2>
          <p>{plans[week - 1].tip}</p>
          <p>
            <strong>Your interests:</strong>{" "}
            {s.concerns.join(", ") || "Building a simple routine"}
          </p>
          <Link className="button secondary" to="/goals">
            Make it a goal
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>
      <section className="panel advisor-panel">
        <div>
          <p className="eyebrow">YOUR DEMO CARE GUIDE</p>
          <h2>A question on your mind?</h2>
          <p>
            Explore scripted educational responses. This is not an AI
            consultation.
          </p>
        </div>
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
        >
          <label>
            Your skincare question
            <input
              required
              maxLength={500}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="How can I keep my routine simple?"
            />
          </label>
          <button className="button secondary" type="submit">
            Explore a demo response
            <ArrowRight size={16} />
          </button>
        </form>
        {answer && (
          <p className="advisor-answer" role="status">
            {answer}
          </p>
        )}
      </section>
      <div className="section-title">
        <h2>Consider this your care edit.</h2>
        <span className="muted">{s.saved.length} saved for later</span>
      </div>
      <div className="three-col">
        {cards.map((c, i) => (
          <article className="panel advice-card" key={c.id}>
            <div className={`advice-art tone-${i}`}>
              <span>{["❋", "☀", "✧"][i]}</span>
            </div>
            <p className="eyebrow">{c.category}</p>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
            <button
              className="text-link"
              aria-pressed={s.saved.includes(c.id)}
              onClick={() => s.toggleSaved(c.id)}
            >
              {s.saved.includes(c.id) ? (
                <Check size={16} />
              ) : (
                <Bookmark size={16} />
              )}{" "}
              {s.saved.includes(c.id) ? "Saved to your edit" : "Save for later"}
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
