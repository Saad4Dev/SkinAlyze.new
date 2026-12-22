import { useIsDemo } from "../../data/workspace";
import { useState } from "react";
import { CheckCircle2, Save, Droplets, Moon, BookOpen } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import {
  useWorkspace as useDemo,
  today,
  Log,
  saveWorkspace,
} from "../../data/workspace";
import { recentLogs } from "../../lib/workspaceInsights";
import { PageHeading } from "../../demo/ui";
export default function DailyLogPage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [params] = useSearchParams();
  const requested = params.get("date") || today();
  const initialDate =
    /^\d{4}-\d{2}-\d{2}$/.test(requested) && requested <= today()
      ? requested
      : today();
  const blank: Log = {
    date: today(),
    condition: "Balanced",
    water: 0,
    sleep: 0,
    stress: "Moderate",
    diet: "Balanced",
    notes: "",
  };
  const [form, setForm] = useState<Log>(
    s.logs.find((x) => x.date === initialDate) || {
      ...blank,
      date: initialDate,
    },
  );
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const week = recentLogs(s.logs, 7);
  function update<K extends keyof Log>(key: K, value: Log[K]) {
    setForm({ ...form, [key]: value });
    setSaved(false);
  }
  return (
    <>
      <PageHeading
        eyebrow="CHECK IN WITH YOURSELF"
        title="How are you feeling today?"
        description="Connect the little things in your day to the way your skin feels."
      />
      <section className="journal-week">
        <div>
          <p className="eyebrow">A WEEK OF LITTLE MOMENTS</p>
          <h2>Your daily pause.</h2>
          <p>Choose a day to reflect or revisit.</p>
        </div>
        <div
          className="week-calendar"
          role="group"
          aria-label="Recent journal dates"
        >
          {Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - 6 + i);
            const key = [
              date.getFullYear(),
              String(date.getMonth() + 1).padStart(2, "0"),
              String(date.getDate()).padStart(2, "0"),
            ].join("-");
            return (
              <button
                key={key}
                aria-label={`Journal for ${key}`}
                aria-pressed={form.date === key}
                className={form.date === key ? "selected" : ""}
                onClick={() => {
                  setForm(
                    s.logs.find((x) => x.date === key) || {
                      ...blank,
                      date: key,
                    },
                  );
                  setSaved(false);
                }}
              >
                <small>
                  {date.toLocaleDateString("en", { weekday: "short" })}
                </small>
                <strong>{date.getDate()}</strong>
                <i
                  className={s.logs.some((x) => x.date === key) ? "logged" : ""}
                />
              </button>
            );
          })}
        </div>
      </section>
      <div className="two-col journal-layout">
        <form
          className="panel form-stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            setSaved(await saveWorkspace("logs", form, () => s.saveLog(form)));
            setSaving(false);
          }}
        >
          {saved && (
            <p role="status" className="success">
              <CheckCircle2 size={18} />
              {isDemo
                ? "Your check-in is saved on this device."
                : "Your check-in is saved to your private account."}
            </p>
          )}
          <label>
            Journal date
            <input
              type="date"
              required
              max={today()}
              value={form.date}
              onChange={(e) => {
                const date = e.target.value;
                setForm(
                  s.logs.find((x) => x.date === date) || { ...blank, date },
                );
                setSaved(false);
              }}
            />
          </label>
          <fieldset>
            <legend>How does your skin feel?</legend>
            <div className="condition-options">
              {["Clear", "Balanced", "Sensitive", "Breakout"].map((c, i) => (
                <button
                  type="button"
                  aria-label={c}
                  aria-pressed={form.condition === c}
                  key={c}
                  className={form.condition === c ? "selected" : ""}
                  onClick={() => update("condition", c)}
                >
                  <span>{["✧", "◉", "❋", "∴"][i]}</span>
                  {c}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            <span>
              <Droplets size={16} />
              Water intake <b>{form.water} glasses</b>
            </span>
            <input
              type="range"
              min="0"
              max="15"
              value={form.water}
              onChange={(e) => update("water", +e.target.value)}
            />
          </label>
          <label>
            <span>
              <Moon size={16} />
              Sleep <b>{form.sleep} hours</b>
            </span>
            <input
              type="range"
              min="0"
              max="12"
              step="0.5"
              value={form.sleep}
              onChange={(e) => update("sleep", +e.target.value)}
            />
          </label>
          <div className="two-col">
            <label>
              Stress level
              <select
                value={form.stress}
                onChange={(e) => update("stress", e.target.value)}
              >
                {["Low", "Moderate", "High"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Diet quality
              <select
                value={form.diet}
                onChange={(e) => update("diet", e.target.value)}
              >
                {["Balanced", "Excellent", "Okay", "Needs attention"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          <label>
            A note for yourself
            <textarea
              aria-label="A note for yourself"
              maxLength={1500}
              placeholder="A new product, a busy day, a little win…"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
            />
          </label>
          <div
            className="journal-prompts"
            role="group"
            aria-label="Journal writing prompts"
          >
            {[
              "What felt different?",
              "A change in my routine",
              "A little win today",
            ].map((prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() =>
                  update(
                    "notes",
                    `${form.notes}${form.notes ? "\n" : ""}${prompt}: `.slice(
                      0,
                      1500,
                    ),
                  )
                }
              >
                {prompt}
              </button>
            ))}
          </div>
          <small className="muted">
            Water and sleep start at zero for a new entry. Adjust them to
            reflect your day; the values shown are what you save.
          </small>
          <button className="button primary" type="submit" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving check-in…" : "Save daily check-in"}
          </button>
          {s.logs.some((l) => l.date === form.date) && (
            <button
              type="button"
              className="button danger"
              onClick={() => {
                if (window.confirm("Permanently delete this journal entry?")) {
                  s.removeLog(form.date);
                  setForm({ ...blank, date: form.date });
                  setSaved(false);
                }
              }}
            >
              Delete this check-in
            </button>
          )}
          <small className="muted">
            Saving the same date updates your existing check-in.
          </small>
        </form>
        <div>
          <section className="journal-fieldnote">
            <img
              src="/images/simple-ritual.webp"
              alt="A quiet still life of a cotton cloth and ceramic water bowl"
              loading="lazy"
              width="900"
              height="600"
            />
            <div>
              <p className="eyebrow">ONE MINUTE, JUST FOR YOU</p>
              <h2>Notice the small things.</h2>
              <p>
                Not every day needs a revelation. A simple observation is
                enough.
              </p>
              <span className="tag">
                <BookOpen size={14} /> {week.length} check-ins this week
              </span>
            </div>
          </section>
          <section className="soft-panel">
            <p className="eyebrow">JOURNAL GUIDE</p>
            <h2>Make your notes useful later</h2>
            <p>
              Include where a change showed up, when you first noticed it and
              what changed in your routine that day.
            </p>
            <p>
              <strong>Example:</strong> “Cheeks felt tight after cleansing.
              Tried a different cleanser this morning.”
            </p>
          </section>
          <section className="panel">
            <h2>Recent check-ins</h2>
            {s.logs.length ? (
              s.logs.slice(0, 7).map((l) => (
                <button
                  className="history-row full-width"
                  key={l.date}
                  onClick={() => {
                    setForm(l);
                    setSaved(false);
                  }}
                >
                  <span>{l.date}</span>
                  <strong>{l.condition}</strong>
                </button>
              ))
            ) : (
              <p className="empty-text">
                Your story starts with your first check-in.
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
