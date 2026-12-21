import GoalHistory from "../../components/GoalHistory";
import { useIsDemo } from "../../data/workspace";
import { ScoreNumber, useAnimatedValue } from "../../demo/motion";
import { useState } from "react";
import { Plus, Target, Check, Trash2 } from "lucide-react";
import { useWorkspace as useDemo, Goal } from "../../data/workspace";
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
      <div className="three-col goal-grid">
        {s.goals.map((g) => (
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
        <Modal title="Set a little intention" onClose={() => setEdit(null)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!edit.name.trim()) return;
              s.saveGoal({ ...edit, name: edit.name.trim() });
              setEdit(null);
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
            <button className="button primary" type="submit">
              {s.goals.some((g) => g.id === edit.id)
                ? "Save goal"
                : "Create goal"}
            </button>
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
