import PersonalGuidance from "../../components/PersonalGuidance";
import { useIsDemo } from "../../data/workspace";
import { accountRequest } from "../../data/accountStore";
import { useState } from "react";
import { Bookmark, Check, Sun, Moon, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { usePreference } from "../../demo/preferences";
import { useWorkspace as useDemo } from "../../data/workspace";
import { PageHeading } from "../../demo/ui";
export default function RecommendationsPage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [asking, setAsking] = useState(false);
  const [filter, setFilter] = usePreference(
    "care-filter",
    ["All", "Hydration", "Daily protection", "Gentle cleanse"],
    "All",
  );
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [reading, setReading] = useState("All notes");
  async function ask() {
    if (!isDemo) {
      setAsking(true);
      try {
        const data = await accountRequest<{ advice: string }>("advice", {
          method: "POST",
          body: JSON.stringify({ question }),
        });
        setAnswer(data.advice);
      } catch (e) {
        setAnswer(
          e instanceof Error ? e.message : "Your care guide is unavailable.",
        );
      } finally {
        setAsking(false);
      }
      return;
    }

    const q = question.toLowerCase();
    setAnswer(
      /pain|bleed|mole|cancer|rash|diagnos/.test(q)
        ? "Speak with a qualified healthcare professional about new, persistent or concerning skin changes."
        : /sun|spf/.test(q)
          ? "explore a broad spectrum SPF 30+ sunscreen, follow its label, and reapply as directed. Your personal needs may vary."
          : /dry|hydrat|moistur/.test(q)
            ? "a simple, fragrance-free moisturiser can be a useful starting point to explore. Patch test new products and stop if irritation occurs."
            : /serum|active|retinol|acid/.test(q)
              ? "keep active ingredients simple. Introduce one change at a time and follow product instructions. A professional can help choose a routine for your skin."
              : "begin with gentle cleansing, moisturising, and daytime sun protection. Keep a journal of how your skin feels and seek professional advice for persistent concerns.",
    );
  }

  const [week, setWeek] = usePreference("care-week", [1, 2, 3, 4], 1);
  const [period, setPeriod] = usePreference(
    "care-period",
    ["Morning", "Evening"],
    "Morning",
  );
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
      text: `For your ${s.skinType.toLowerCase() || "personal"} profile, explore a simple cleanser and moisturiser routine. ${s.skinType === "Dry" ? "Look for a richer, fragrance-free moisturiser." : s.skinType === "Oily" ? "A lightweight moisturiser may feel more comfortable." : "Choose textures that feel comfortable on your skin."}`,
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
  const productIdeas = [
    {
      id: "idea-cream",
      name: "Barrier comfort cream",
      type: "Moisturizer",
      focus: "Hydration",
      ingredients: "Glycerin, ceramides",
      note: "A fragrance-free cream concept for a simple moisturising step. Choose a texture that feels comfortable on your skin.",
      benefit:
        "Glycerin helps bind water. Ceramides are lipids found in the skin barrier.",
      usage: "Apply after cleansing, while skin is still slightly damp.",
      image: "barrier-cream",
      alt: "Ivory moisturiser jar and lid, fully visible on pale travertine",
    },
    {
      id: "idea-spf",
      name: "Everyday sun fluid",
      type: "Sunscreen",
      focus: "Daily protection",
      ingredients: "Broad spectrum UV filters",
      note: "A daytime sunscreen concept. Choose SPF 30+ and use and reapply according to the product label.",
      benefit:
        "Broad-spectrum filters protect against both UVA and UVB exposure.",
      usage:
        "Apply as the final morning skincare step and follow the label for amount and reapplication.",
      image: "sun-fluid",
      alt: "Unbranded sunscreen bottle in soft sunlight",
    },
    {
      id: "idea-cleanse",
      name: "Soft reset cleanser",
      type: "Cleanser",
      focus: "Gentle cleanse",
      ingredients: "Gentle cleansing agents, glycerin",
      note: "A mild cleanser concept to keep your routine uncomplicated. Follow the product label and avoid over-cleansing.",
      benefit:
        "Cleansing agents lift surface oil and residue so they can be rinsed away.",
      usage:
        "Massage gently with lukewarm water and rinse. Follow with moisturiser.",
      image: "gentle-cleanser",
      alt: "Frosted sage cleanser pump bottle with water droplets",
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="CARE THAT FEELS LIKE YOU"
        title="A little guidance. A little glow."
        description={`${isDemo ? "An illustrative routine" : "Care guidance"} inspired by your ${s.skinType.toLowerCase() || "personal"} profile.`}
        action={
          <Link className="button secondary" to="/profile">
            Refine skin profile
            <ArrowRight size={16} />
          </Link>
        }
      />
      {!isDemo && <PersonalGuidance />}
      <details className="care-framework" open={isDemo || undefined}>
        <summary>
          <span>Explore a four-week routine framework</span>
          <small>Optional reading · not a prescribed care plan</small>
        </summary>
        <section className="recommendation-banner">
          <Sparkles size={28} />
          <div>
            <p className="eyebrow">AN OPTIONAL ROUTINE FRAMEWORK</p>
            <h2>A thoughtful routine, one week at a time.</h2>
            <p>
              Build a simple morning and evening ritual, then reflect on how it
              feels.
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
            <div
              className="segmented"
              role="group"
              aria-label="Routine time of day"
            >
              {["Morning", "Evening"].map((p) => (
                <button
                  key={p}
                  aria-pressed={period === p}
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
                        period === "Morning"
                          ? "Begin with water or a gentle cleanser."
                          : "Wash away sunscreen, makeup and the day’s residue.",
                        "Apply after cleansing, while skin is slightly damp.",
                        "Finish with sunscreen. Follow the label for reapplication.",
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
      </details>
      {isDemo && (
        <section className="recommendation-shelf">
          <div className="section-title">
            <div>
              <p className="eyebrow">THE EVERYDAY EDIT</p>
              <h2>A few thoughtful essentials.</h2>
            </div>
            <span className="muted">Illustrative product concepts</span>
          </div>
          <div
            className="care-filters"
            role="group"
            aria-label="Filter care essentials"
          >
            {["All", "Hydration", "Daily protection", "Gentle cleanse"].map(
              (f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  className={filter === f ? "selected" : ""}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ),
            )}
          </div>
          <div className="three-col care-products">
            {productIdeas
              .filter((p) => filter === "All" || p.focus === filter)
              .map((p) => (
                <article key={p.id} className="panel care-product">
                  <div className="care-product-image">
                    <img
                      src={`/images/${p.image}.webp`}
                      alt={p.alt}
                      width="900"
                      height="600"
                      loading="lazy"
                      decoding="async"
                    />
                    <span>{p.focus}</span>
                  </div>
                  <p className="eyebrow">
                    {p.type.toUpperCase()} · SAMPLE CONCEPT
                  </p>
                  <h3>{p.name}</h3>
                  <details>
                    <summary>
                      Why this essential? <span>+</span>
                    </summary>
                    <p>{p.note}</p>
                    <p>
                      <strong>Ingredient inspiration:</strong> {p.ingredients}.{" "}
                      {p.benefit}
                    </p>
                    <p>
                      <strong>How to use:</strong> {p.usage}
                    </p>
                  </details>
                  <button
                    className="button secondary"
                    disabled={s.products.some((x) => x.id === p.id)}
                    onClick={() =>
                      s.saveProduct({
                        id: p.id,
                        name: p.name,
                        brand: "Sample collection",
                        category: p.type,
                        ingredients: p.ingredients,
                        active: true,
                        notes: p.note,
                      })
                    }
                  >
                    {s.products.some((x) => x.id === p.id) ? (
                      <>
                        <Check size={15} />
                        On your shelf
                      </>
                    ) : (
                      <>
                        Add to my shelf
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </article>
              ))}
          </div>
        </section>
      )}
      <section className="panel skin-type-guide">
        <div className="section-title">
          <div>
            <p className="eyebrow">THE PROFILE GUIDE</p>
            <h2>Get to know your skin type</h2>
          </div>
        </div>
        <div className="skin-type-grid">
          {[
            [
              "Dry",
              "Often feels tight or looks flaky. Note whether a richer moisturiser feels comfortable.",
            ],
            [
              "Oily",
              "May look shiny across much of the face. Explore lightweight textures labelled non-comedogenic.",
            ],
            [
              "Combination",
              "Often feels drier on the cheeks and shinier through the centre of the face.",
            ],
            [
              "Sensitive",
              "May sting or feel uncomfortable with some products. Note which products you tolerate.",
            ],
            [
              "Normal",
              "Often feels comfortable across most areas. Keep the routine simple and note seasonal changes.",
            ],
          ].map(([type, note]) => (
            <details className="insight-disclosure" key={type}>
              <summary>
                {type}
                {type === s.skinType && <small>Your profile</small>}
              </summary>
              <p>{note}</p>
            </details>
          ))}
        </div>
        <a
          className="text-link"
          href="https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-budget"
        >
          Skincare basics from the American Academy of Dermatology{" "}
          <ArrowRight size={14} />
        </a>
      </section>
      <section className="panel advisor-panel">
        <div>
          <p className="eyebrow">YOUR CARE GUIDE</p>
          <h2>A question on your mind?</h2>
          <p>Get a general skincare tip for common routine questions.</p>
        </div>
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            void ask();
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
          <button className="button secondary" type="submit" disabled={asking}>
            {asking ? "Preparing…" : "Get a skincare tip"}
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
      <div className="care-filters" role="group" aria-label="Reading list">
        {["All notes", "Saved notes"].map((value) => (
          <button
            key={value}
            aria-pressed={reading === value}
            className={reading === value ? "active" : ""}
            onClick={() => setReading(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="three-col care-editorials">
        {cards
          .filter((c) => reading === "All notes" || s.saved.includes(c.id))
          .map((c) => {
            const i = cards.findIndex((card) => card.id === c.id);
            return (
              <article className="panel advice-card" key={c.id}>
                <div className={`advice-art tone-${i}`}>
                  <img
                    src={`/images/${["barrier-care", "sun-care", "simple-ritual"][i]}.webp`}
                    alt={
                      [
                        "Moisturiser ribbon on an ivory dish with a sage leaf",
                        "Ivory sun hat and olive branch in soft sunlight",
                        "Cotton washcloth and ceramic water bowl for a gentle ritual",
                      ][i]
                    }
                    decoding="async"
                    width="900"
                    height="600"
                    loading="lazy"
                  />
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
                  {s.saved.includes(c.id)
                    ? "Saved to your edit"
                    : "Save for later"}
                </button>
              </article>
            );
          })}
      </div>
      {reading === "Saved notes" &&
        !cards.some((c) => s.saved.includes(c.id)) && (
          <section className="panel empty-state">
            <Bookmark size={30} />
            <h2>A place for the notes you come back to.</h2>
            <p>Save an article from All notes to collect it here.</p>
            <button
              className="button secondary"
              onClick={() => setReading("All notes")}
            >
              Browse all notes
            </button>
          </section>
        )}
    </>
  );
}
