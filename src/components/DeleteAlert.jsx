import { useId, useState } from "react";
import { Trash2 } from "lucide-react";
import Model from "./Model";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default function DeleteAlert({ kind, item, onClose, onDelete }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const descriptionId = useId();
  const category = kind === "category";
  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await onDelete(item.id);
    } catch (err) {
      const status = err.response?.status;
      if (category && status === 409) {
        setError(
          "This category is linked to income or expenses. It can’t be deleted while those entries use it.",
        );
      } else if (status === 404) {
        setError(
          "This item is unavailable. Refresh the page to check your list.",
        );
      } else {
        setError("Couldn’t delete this " + kind + ". Please try again.");
      }
      setBusy(false);
    }
  }
  return (
    <Model
      kind="delete"
      title={"Delete " + kind + "?"}
      icon={<Trash2 size={21} />}
      busy={busy}
      onClose={onClose}
      descriptionId={descriptionId}
    >
      <div id={descriptionId}>
        <div className="deletePreview">
          <div>
            <strong>{item.name}</strong>
            <small>
              {category ? (
                item.type === "income" ? (
                  "Income category"
                ) : (
                  "Expense category"
                )
              ) : (
                <>
                  {item.categoryName} ·{" "}
                  <time dateTime={item.date}>
                    {dateFormat.format(new Date(item.date + "T12:00"))}
                  </time>
                </>
              )}
            </small>
          </div>
          {!category && <b>{currency.format(item.amount)}</b>}
        </div>
        <p className="deleteWarning">
          This will permanently remove the {category ? "category" : "entry"}{" "}
          from your {category ? "list" : "records"}. You can’t undo this action.
        </p>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="entryActions">
        <button
          data-initial-focus
          type="button"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="button"
          className="confirmDelete"
          disabled={busy}
          onClick={confirm}
        >
          {busy ? "Deleting…" : "Delete " + kind}
        </button>
      </div>
    </Model>
  );
}
