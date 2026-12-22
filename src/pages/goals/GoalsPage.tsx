import GoalHistory from "../../components/GoalHistory";
import { useIsDemo } from "../../data/workspace";
import { ScoreNumber, useAnimatedValue } from "../../demo/motion";
import { useState } from "react";
import { Plus, Target, Check, Trash2 } from "lucide-react";
import {
  useWorkspace as useDemo,
  Goal,
  saveWorkspace,
} from "../../data/workspace";
import { Modal, PageHeading } from "../../demo/ui";
function GoalProgress({
  current,
  target,
}: {
  current: number;
  target: number;
}) {
  const displayed = useAnimatedValue(current);
  return (
    <>
      <p>
        <strong className="goal-number">
          <ScoreNumber value={current} displayed={displayed} />
        </strong>{" "}
        / {target} check-ins
      </p>
      <progress
        aria-label="Goal progress"
        aria-valuenow={current}
        max={target}
        value={displayed}
      />
    </>
  );
}
export default function GoalsPage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [edit, setEdit] = useState<Goal | null>(null);
  const [remove, setRemove] = useState<Goal | null>(null);
  const [filter, setFilter] = useState("All");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const completed = s.goals.filter((g) => g.current >= g.target).length;
  const visible = s.goals.filter(
    (g) =>
      filter === "All" ||
      (filter === "Completed" ? g.current >= g.target : g.current < g.target),
  );
  return (
    <>
      <PageHeading
        eyebrow="SMALL STEPS, MEANINGFUL CHANGE"
        title="Grow into your good habits."
        description="Set an intention. Show up for yourself. Celebrate every step."
        action={
          <button
            className="button primary"
            onClick={() =>
              setEdit({
                id: crypto.randomUUID(),
                name: "",
                current: 0,
                target: 7,
              })
            }
          >
            <Plus size={17} />
            Set a goal
          </button>
        }
      />
      <section className="goals-compass">
        <div>
          <span className="stat-icon sage">
            <Target />
          </span>
          <div>
            <p className="eyebrow">DIRECTION, WITHOUT PRESSURE</p>
            <h2>
              {s.goals.length
                ? `${completed} intentions brought to life.`
                : "Choose one small intention."}
            </h2>
            <p>
              {s.goals.length - completed} active ·{" "}
              {s.goals.reduce((sum, g) => sum + g.current, 0)} total check-ins.
              Progress comes from what you log, never an automatic score.
            </p>
          </div>
        </div>
        <div className="goal-orbit" aria-hidden="true">
          <Target size={72} />
        </div>
      </section>
      <div className="goal-intentions">
        <span className="eyebrow">BORROW A LITTLE INSPIRATION</span>
        {[
          "Make space for evening care",
          "Remember morning SPF",
          "Write a daily skin check-in",
        ].map((name) => (
          <button
            key={name}
            onClick={() =>
              setEdit({ id: crypto.randomUUID(), name, current: 0, target: 7 })
            }
          >
            <Plus size={13} />
            {name}
          </button>
        ))}
      </div>
      <div className="care-filters" role="group" aria-label="Goal status">
        {["All", "In progress", "Completed"].map((value) => (
          <button
            key={value}
            aria-pressed={filter === value}
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="three-col goal-grid">
        {visible.map((g) => (
          <section
            className={`panel goal-card ${g.current >= g.target ? "goal-achieved" : ""}`}
            key={g.id}
          >
            <div className="panel-heading">
              <span className="stat-icon sage">
                {g.current >= g.target ? <Check /> : <Target />}
              </span>
              <button
                className="icon-button"
                aria-label={`Delete ${g.name}`}
                onClick={() => setRemove(g)}
              >
                <Trash2 size={17} />
              </button>
            </div>
            <span className="tag">
              {g.current >= g.target ? "Completed · Well done!" : "In progress"}
            </span>
            <h2>{g.name}</h2>
            <GoalProgress current={g.current} target={g.target} />
            <button className="text-link" onClick={() => setEdit(g)}>
              Edit goal
            </button>
            {!isDemo && <GoalHistory key={g.id + g.current} id={g.id} />}
            <div className="goal-actions">
              <button
                className="button primary"
                disabled={g.current >= g.target}
                onClick={() => s.saveGoal({ ...g, current: g.current + 1 })}
              >
                <Plus size={15} />
                Log progress
              </button>
              <button
                className="text-link"
                disabled={!g.current}
                onClick={() =>
                  s.saveGoal({ ...g, current: Math.max(0, g.current - 1) })
                }
              >
                Undo
              </button>
            </div>
          </section>
        ))}
      </div>
      {!!s.goals.length && !visible.length && (
        <section className="panel empty-state">
          <Check size={30} />
          <h2>
            {filter === "Completed"
              ? "The little wins are on their way."
              : "A little space for your next intention."}
          </h2>
          <p>Choose another view to see your goals.</p>
          <button className="button secondary" onClick={() => setFilter("All")}>
            Show all goals
          </button>
        </section>
      )}
      {!s.goals.length && (
        <section className="panel empty-state">
          <Target size={36} />
          <h2>Your next chapter starts here.</h2>
          <p>Add a goal to make your intentions tangible.</p>
        </section>
      )}
      <div className="soft-panel">
        <p className="eyebrow">YOUR PACE IS THE RIGHT PACE</p>
        <h2>Consistency over perfection.</h2>
        <p>
          Goals track your own check-ins. There is no pressure to chase a number
          — build habits that feel sustainable.
        </p>
      </div>
      {edit && (
        <Modal
          title="Set a little intention"
          onClose={() => {
            setSaveError("");
            setEdit(null);
          }}
        >
          <form
            className="form-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!edit.name.trim()) return;
              setSaving(true);
              setSaveError("");
              const goal = { ...edit, name: edit.name.trim() };
              if (await saveWorkspace("goals", goal, () => s.saveGoal(goal)))
                setEdit(null);
              else
                setSaveError(
                  "Your goal could not be saved. Your entries are still here; please try again.",
                );
              setSaving(false);
            }}
          >
            <label>
              What would you like to work on?
              <input
                required
                maxLength={100}
                placeholder="Wear sunscreen every morning"
                pattern={".*\\S.*"}
                title="Enter at least one non-space character"
                value={edit.name}
                onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              />
            </label>
            <label>
              Target check-ins
              <input
                type="number"
                required
                min={Math.max(1, edit.current)}
                max={365}
                value={edit.target}
                onChange={(e) => setEdit({ ...edit, target: +e.target.value })}
              />
            </label>
            <button className="button primary" type="submit" disabled={saving}>
              {s.goals.some((g) => g.id === edit.id)
                ? "Save goal"
                : "Create goal"}
            </button>
            {saveError && (
              <p role="alert" className="error">
                {saveError}
              </p>
            )}
          </form>
        </Modal>
      )}
      {remove && (
        <Modal title="Remove this goal?" onClose={() => setRemove(null)}>
          <p>Your progress for “{remove.name}” will be removed.</p>
          <div className="dialog-actions">
            <button
              className="button secondary"
              onClick={() => setRemove(null)}
            >
              Keep goal
            </button>
            <button
              className="button danger"
              onClick={() => {
                s.removeGoal(remove.id);
                setRemove(null);
              }}
            >
              Remove goal
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
