import { useState } from "react";
import { Link } from "react-router-dom";
import { Sun, Moon, Check, ArrowUpRight } from "lucide-react";
import { useWorkspace, today } from "../data/workspace";
import { routineProducts } from "../lib/workspaceInsights";
import ProductArtwork from "./ProductArtwork";

export default function RoutineChecklist() {
  const s = useWorkspace();
  const [period, setPeriod] = useState<"Morning" | "Evening">(() =>
    new Date().getHours() >= 17 ? "Evening" : "Morning",
  );
  const products = routineProducts(s.products, s.preferences, period);
  const checked = s.routineDate === today() ? s.routine : {};
  const done = products.filter((p) => checked[period + p.id]).length;
  return (
    <section className="panel routine-panel studio-routine">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">A MOMENT FOR YOU</p>
          <h2>Your daily ritual</h2>
        </div>
        <span className="ritual-count">
          {done}
          <small> / {products.length}</small>
        </span>
      </div>
      <div className="segmented" role="group" aria-label="Daily ritual time">
        {(["Morning", "Evening"] as const).map((p) => (
          <button
            key={p}
            aria-pressed={p === period}
            className={p === period ? "selected" : ""}
            onClick={() => setPeriod(p)}
          >
            {p === "Morning" ? <Sun size={16} /> : <Moon size={16} />} {p}
          </button>
        ))}
      </div>
      {products.length > 0 && (
        <progress
          aria-label={`${period} routine completion`}
          max={products.length}
          value={done}
        />
      )}
      <div className="routine-list illustrated-ritual">
        {products.map((p, i) => (
          <button
            key={p.id}
            className={`routine-step ${checked[period + p.id] ? "done" : ""}`}
            aria-pressed={!!checked[period + p.id]}
            onClick={() => s.toggleRoutine(period + p.id)}
          >
            <span className="ritual-thumbnail">
              <ProductArtwork category={p.category} compact />
              <small>{String(i + 1).padStart(2, "0")}</small>
            </span>
            <span>
              <strong>{p.name}</strong>
              <small>
                {p.category}
                {p.frequency ? ` · ${p.frequency}` : ""}
              </small>
            </span>
            <span className="checkbox">
              {checked[period + p.id] && <Check size={14} />}
            </span>
          </button>
        ))}
        {!products.length && (
          <div className="ritual-empty">
            <Sun size={28} />
            <h3>Your {period.toLowerCase()} starts here.</h3>
            <p>
              Add a product and choose when you use it. Paused products stay off
              your checklist.
            </p>
          </div>
        )}
      </div>
      {products.length > 0 && done === products.length && (
        <p role="status" className="ritual-finished">
          <Check size={16} /> Ritual complete. A little time, well spent.
        </p>
      )}
      {!!products.length && (
        <p className="ritual-caption">
          Category illustrations · follow your product labels.
        </p>
      )}
      <Link className="text-link" to="/products">
        Edit your shelf & schedule <ArrowUpRight size={16} />
      </Link>
    </section>
  );
}
