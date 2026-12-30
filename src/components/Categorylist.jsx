import { Pencil, Tag, Trash2 } from "lucide-react";
export default function Categorylist({
  categories,
  onEditCategory,
  onDeleteCategory,
}) {
  return (
    <div className="categoryBooks">
      {["income", "expense"].map((type) => {
        const list = categories.filter((c) => c.type.toLowerCase() === type);
        return (
          <section className="paper" key={type}>
            <h3>
              {type === "income" ? "Income" : "Expenses"} · {list.length}
            </h3>
            {!list.length && <p>No {type} categories yet</p>}
            {list.map((c) => (
              <div className="bookRow" key={c.id}>
                <span>
                  {c.icon?.startsWith("http") ? (
                    <img alt="" width="24" src={c.icon} />
                  ) : (
                    c.icon || <Tag size={18} />
                  )}
                </span>
                <b>{c.name}</b>
                <button
                  onClick={() => onEditCategory(c)}
                  aria-label={"Edit " + c.name}
                >
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(c)}
                  aria-label={"Delete " + c.name}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
