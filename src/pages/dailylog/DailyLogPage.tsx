import { useIsDemo } from "../../data/workspace";
import { useState } from "react";
import { CheckCircle2, Save, Droplets, Moon } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import {
  useWorkspace as useDemo,
  today,
  Log,
  saveWorkspace,
} from "../../data/workspace";
import JournalCalendar from "../../components/JournalCalendar";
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
  const reviewedFields = [
    "condition",
    "water",
    "sleep",
    "stress",
    "diet",
    "notes",
  ];
  const [reviewed, setReviewed] = useState<string[]>(
    s.logs.some((l) => l.date === initialDate) ? reviewedFields : [],
  );
  function selectDate(date: string) {
    const entry = s.logs.find((l) => l.date === date);
    setForm(entry || { ...blank, date });
    setReviewed(entry ? reviewedFields : []);
    setSaved(false);
  }
  function update<K extends keyof Log>(key: K, value: Log[K]) {
    setForm({ ...form, [key]: value });
    setReviewed((fields) => [...new Set([...fields, key])]);
    setSaved(false);
  }
  return (
    <>
      <PageHeading
        eyebrow="CHECK IN WITH YOURSELF"
        title="How are you feeling today?"
        description="Record your skin observations and daily habits."
      />
      <div className="journal-date-caption">
        <p>
          {new Date(form.date + "T12:00:00").toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <span>
          {s.logs.some((l) => l.date === form.date)
            ? "Revisiting a saved moment"
            : "A new page in your journal"}
        </span>
      </div>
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
                if (e.target.value) selectDate(e.target.value);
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
          <div
            className="hydration-dial"
            role="group"
            aria-label="Hydration controls"
          >
            <span className="eyebrow">A LITTLE HYDRATION</span>
            <div>
              <button
                type="button"
                className="icon-button"
                aria-label="Log one fewer glass"
                disabled={form.water === 0}
                onClick={() => update("water", Math.max(0, form.water - 1))}
              >
                −
              </button>
              <strong>
                {form.water}
                <small>glasses</small>
              </strong>
              <button
                type="button"
                className="icon-button"
                aria-label="Log one more glass"
                disabled={form.water === 15}
                onClick={() => update("water", Math.min(15, form.water + 1))}
              >
                +
              </button>
            </div>
            <div className="glass-markers" aria-hidden="true">
              {Array.from({ length: 15 }, (_, i) => (
                <i key={i} className={i < form.water ? "filled" : ""} />
              ))}
            </div>
          </div>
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
              max="24"
              step="0.5"
              value={form.sleep}
              onChange={(e) => update("sleep", +e.target.value)}
            />
          </label>
          <div className="two-col">
            <fieldset className="pace-selector">
              <legend>Your pace today</legend>
              <div>
                {[
                  ["Low", "Calm"],
                  ["Moderate", "Steady"],
                  ["High", "Stretched"],
                ].map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    aria-label={`${label}: ${value} stress`}
                    aria-pressed={form.stress === value}
                    className={form.stress === value ? "selected" : ""}
                    onClick={() => update("stress", value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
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
          {isDemo && (
            <>
              <label>
                Mood
                <select
                  aria-label="Mood"
                  value={form.mood || "Content"}
                  onChange={(e) => {
                    setForm({ ...form, mood: e.target.value });
                    setSaved(false);
                  }}
                >
                  {["Upbeat", "Content", "Tired", "Low", "Energetic"].map(
                    (mood) => (
                      <option key={mood}>{mood}</option>
                    ),
                  )}
                </select>
              </label>
              <fieldset>
                <legend>Skincare habits</legend>
                <div className="concern-options">
                  {[
                    "Morning cleanse",
                    "Moisturizer",
                    "Morning SPF",
                    "Evening cleanse",
                  ].map((habit) => (
                    <label key={habit}>
                      <input
                        type="checkbox"
                        checked={form.habits?.includes(habit) || false}
                        onChange={(e) => {
                          setForm({
                            ...form,
                            habits: e.target.checked
                              ? [...(form.habits || []), habit]
                              : (form.habits || []).filter(
                                  (item) => item !== habit,
                                ),
                          });
                          setSaved(false);
                        }}
                      />
                      {habit}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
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
              onClick={async () => {
                if (window.confirm("Permanently delete this journal entry?")) {
                  setSaving(true);
                  if (
                    await saveWorkspace(
                      `logs/${form.date}`,
                      undefined,
                      () => s.removeLog(form.date),
                      "DELETE",
                    )
                  ) {
                    setForm({ ...blank, date: form.date });
                    setReviewed([]);
                    setSaved(false);
                  }
                  setSaving(false);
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
        <div className="journal-sidebar">
          <JournalCalendar
            selected={form.date}
            logs={s.logs}
            onSelect={selectDate}
          />
          <section className="entry-progress">
            <div>
              <h3>Your daily pause</h3>
              <span>{saved ? "Saved" : `${reviewed.length} / 6`}</span>
            </div>
            <progress
              aria-label="Journal fields reviewed"
              value={reviewed.length}
              max={6}
            />
            <p>
              {saved
                ? "Your observations are saved."
                : "Fields reviewed · a gentle guide, not a requirement."}
            </p>
          </section>
          <section
            className="panel recent-checkins"
            aria-label="Recent check-ins"
          >
            <h2>Recent check-ins</h2>
            {s.logs.length ? (
              s.logs.slice(0, 7).map((l) => (
                <button
                  className="recent-checkin-row"
                  aria-pressed={form.date === l.date}
                  key={l.date}
                  onClick={() => {
                    selectDate(l.date);
                  }}
                >
                  <time dateTime={l.date}>{l.date}</time>
                  <strong>{l.condition}</strong>
                </button>
              ))
            ) : (
              <p className="empty-text">No saved moments to revisit yet.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
