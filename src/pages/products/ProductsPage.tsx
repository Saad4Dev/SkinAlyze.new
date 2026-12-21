import { useState } from "react";
import { Plus, Pencil, Trash2, FlaskConical, Search } from "lucide-react";
import { useWorkspace as useDemo, Product, today } from "../../data/workspace";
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
  const [edit, setEdit] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [remove, setRemove] = useState<Product | null>(null);
  const items = s.products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="YOUR EVERYDAY ESSENTIALS"
        title="A shelf with intention."
        description="Keep your skincare simple, organised, and personal."
        action={
          <button
            className="button primary"
            onClick={() =>
              setEdit({
                id: crypto.randomUUID(),
                name: "",
                brand: "",
                category: "Cleanser",
                ingredients: "",
                active: true,
              })
            }
          >
            <Plus size={17} />
            Add product
          </button>
        }
      />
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
      <div className="product-grid">
        {items.map((p, i) => (
          <article className="panel product-card" key={p.id}>
            <div className={`product-visual tone-${i % 4}`}>
              <div
                className={`bottle ${p.category === "Moisturizer" ? "jar" : ""}`}
              >
                <div className="bottle-cap" />
                <div className="bottle-label">
                  <small>{p.brand || "MY SKINCARE"}</small>
                  <FlaskConical size={20} />
                  <span>{p.category}</span>
                </div>
              </div>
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
                  onClick={() => setEdit(p)}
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
        </section>
      )}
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
            onSubmit={(e) => {
              e.preventDefault();
              if (!edit.name.trim()) return;
              s.saveProduct({ ...edit, name: edit.name.trim() });
              setEdit(null);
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
                onChange={(e) => setEdit({ ...edit, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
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
            <button className="button primary" type="submit">
              Save product
            </button>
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
