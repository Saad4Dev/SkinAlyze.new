import { useState } from "react";
import { Plus, Pencil, Trash2, FlaskConical, Search } from "lucide-react";
import {
  useIsDemo,
  useWorkspace as useDemo,
  Product,
  today,
  saveWorkspace,
} from "../../data/workspace";
import { productTime, type RoutineTime } from "../../lib/workspaceInsights";
import RoutineChecklist from "../../components/RoutineChecklist";
import ProductArtwork from "../../components/ProductArtwork";
import { Modal, PageHeading } from "../../demo/ui";
const categories = [
  "Cleanser",
  "Serum",
  "Moisturizer",
  "Sunscreen",
  "Toner",
  "Treatment",
  "Other",
];
export default function ProductsPage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [edit, setEdit] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [remove, setRemove] = useState<Product | null>(null);
  const [status, setStatus] = useState("All");
  const [view, setView] = useState("Shelf");
  const [schedule, setSchedule] = useState<RoutineTime>("Both");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const items = s.products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (status === "All" || (status === "In routine" ? p.active : !p.active)) &&
      `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="YOUR EVERYDAY ESSENTIALS"
        title="My products"
        description="Manage products and schedule your morning and evening routines."
        action={
          <button
            className="button primary"
            onClick={() => {
              setSchedule("Both");
              setSaveError("");
              setEdit({
                id: crypto.randomUUID(),
                name: "",
                brand: "",
                category: "Cleanser",
                ingredients: "",
                active: true,
              });
            }}
          >
            <Plus size={17} />
            Add product
          </button>
        }
      />
      <section className="shelf-intro">
        <div>
          <p className="eyebrow">A PLACE FOR WHAT YOU ACTUALLY USE</p>

          <p>
            {s.products.filter((p) => p.active).length} in your routine ·{" "}
            {s.products.filter((p) => !p.active).length} paused. Set a morning
            or evening schedule in each product’s details.
          </p>
          <div
            className="segmented"
            role="group"
            aria-label="Product workspace view"
          >
            {["Shelf", "Daily ritual"].map((v) => (
              <button
                key={v}
                aria-pressed={view === v}
                className={view === v ? "selected" : ""}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </section>
      {view === "Daily ritual" && <RoutineChecklist />}
      <div hidden={view !== "Shelf"}>
        <div className="filter-bar">
          <label className="search-field">
            <Search size={17} />
            <input
              aria-label="Search products"
              placeholder="Find a product or brand…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter product category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {["All", ...categories].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <span className="muted">{items.length} products</span>
        </div>
        <div className="care-filters" role="group" aria-label="Product status">
          {["All", "In routine", "Paused"].map((value) => (
            <button
              key={value}
              className={status === value ? "active" : ""}
              aria-pressed={status === value}
              onClick={() => setStatus(value)}
            >
              {value}
            </button>
          ))}
        </div>
        {!!items.length && (
          <p className="category-art-note">
            Category imagery is illustrative. Saved names and details identify
            your own products.
          </p>
        )}
        <div className="product-grid">
          {items.map((p, i) => (
            <article className="panel product-card" key={p.id}>
              <div className={`product-visual tone-${i % 4}`}>
                <ProductArtwork category={p.category} />
                <span className={`product-status ${p.active ? "" : "paused"}`}>
                  {p.active ? "In my routine" : "On the shelf"}
                </span>
              </div>
              <p className="eyebrow">
                {p.brand || "PERSONAL COLLECTION"} · {p.category}
              </p>
              <h2>{p.name}</h2>
              <p className="ingredients">
                {p.ingredients || "No ingredients added yet"}
              </p>
              <span className="schedule-label">
                {productTime(p, s.preferences) === "Both"
                  ? "Morning & evening"
                  : productTime(p, s.preferences)}
                {!p.active ? " · Paused" : ""}
              </span>
              <details className="product-expanded">
                <summary>
                  Details & usage <span>+</span>
                </summary>
                <p>
                  <strong>Frequency:</strong>{" "}
                  {p.frequency || "Not set — follow the product label"}
                </p>
                <p>
                  <strong>Started:</strong> {p.startedDate || "Not recorded"}
                </p>
                {isDemo && (
                  <p>
                    <strong>Sample usage history:</strong>{" "}
                    {
                      s.logs.filter((log) => log.productIds?.includes(p.id))
                        .length
                    }{" "}
                    journal days
                    {s.logs.find((log) => log.productIds?.includes(p.id)) &&
                      ` · Last recorded ${s.logs.find((log) => log.productIds?.includes(p.id))!.date}`}
                  </p>
                )}
                <p>
                  {p.notes ||
                    "Add your own observations, texture preferences, or reminders when editing this product."}
                </p>
              </details>
              <div className="product-actions">
                <button
                  className="text-link"
                  onClick={() => s.saveProduct({ ...p, active: !p.active })}
                >
                  {p.active ? "Pause product" : "Add to routine"}
                </button>
                <div>
                  <button
                    className="icon-button"
                    aria-label={`Edit ${p.name}`}
                    onClick={() => {
                      setSchedule(productTime(p, s.preferences));
                      setSaveError("");
                      setEdit(p);
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => setRemove(p)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!items.length && (
          <section className="panel empty-state">
            <FlaskConical size={38} />
            <h2>A little room on your shelf.</h2>
            <p>
              {s.products.length
                ? "Try another search or category."
                : "Add your first product to build a routine."}
            </p>
            {s.products.length > 0 && (
              <button
                className="button secondary"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setStatus("All");
                }}
              >
                Clear filters
              </button>
            )}
          </section>
        )}
      </div>
      {edit && (
        <Modal
          title={
            s.products.some((p) => p.id === edit.id)
              ? "Edit your essential"
              : "Add to your shelf"
          }
          onClose={() => setEdit(null)}
        >
          <form
            className="form-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!edit.name.trim()) return;
              setSaving(true);
              setSaveError("");
              const product = { ...edit, name: edit.name.trim() };
              const saved = await saveWorkspace("products", product, () =>
                s.saveProduct(product),
              );
              if (saved) {
                const key = `routine-time-${edit.id}`;
                const scheduled = await saveWorkspace(
                  "preferences",
                  { key, value: schedule },
                  () => s.setPreference(key, schedule),
                );
                if (scheduled) setEdit(null);
                else
                  setSaveError(
                    "Your product was saved, but its schedule could not be saved. Please try again.",
                  );
              } else
                setSaveError(
                  "Your product could not be saved. Your entries are still here; please try again.",
                );
              setSaving(false);
            }}
          >
            <label>
              Product name
              <input
                required
                maxLength={100}
                pattern={".*\\S.*"}
                title="Enter at least one non-space character"
                value={edit.name}
                onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              />
            </label>
            <label>
              Brand
              <input
                maxLength={80}
                value={edit.brand}
                onChange={(e) => setEdit({ ...edit, brand: e.target.value })}
              />
            </label>
            <label>
              Category
              <select
                value={edit.category}
                onChange={(e) => {
                  setEdit({ ...edit, category: e.target.value });
                  if (e.target.value === "Sunscreen") setSchedule("Morning");
                }}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Routine schedule
              <select
                aria-label="Routine schedule"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value as RoutineTime)}
              >
                <option value="Both">Morning & evening</option>
                <option value="Morning">Morning only</option>
                <option value="Evening">Evening only</option>
              </select>
              <small>
                Controls your checklist, not usage instructions. Follow the
                product label.
              </small>
            </label>
            <label>
              Key ingredients
              <input
                maxLength={200}
                value={edit.ingredients}
                onChange={(e) =>
                  setEdit({ ...edit, ingredients: e.target.value })
                }
              />
            </label>
            <label>
              How often do you use it?
              <input
                maxLength={80}
                placeholder="Every morning"
                value={edit.frequency || ""}
                onChange={(e) =>
                  setEdit({ ...edit, frequency: e.target.value })
                }
              />
            </label>
            <label>
              Started using
              <input
                type="date"
                max={today()}
                value={edit.startedDate || ""}
                onChange={(e) =>
                  setEdit({ ...edit, startedDate: e.target.value })
                }
              />
            </label>
            <label>
              Your notes
              <textarea
                aria-label="Your notes"
                maxLength={1000}
                value={edit.notes || ""}
                onChange={(e) => setEdit({ ...edit, notes: e.target.value })}
              />
            </label>
            <button className="button primary" type="submit" disabled={saving}>
              {saving ? "Saving product…" : "Save product"}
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
        <Modal title="Remove this product?" onClose={() => setRemove(null)}>
          <p>{remove.name} will be removed from your shelf and daily ritual.</p>
          <div className="dialog-actions">
            <button
              className="button secondary"
              onClick={() => setRemove(null)}
            >
              Keep product
            </button>
            <button
              className="button danger"
              onClick={() => {
                s.removeProduct(remove.id);
                setRemove(null);
              }}
            >
              Remove product
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
