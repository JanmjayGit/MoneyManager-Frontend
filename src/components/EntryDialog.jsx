import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Tag } from "lucide-react";
import EmojiPickerPopup from "./EmojiPickerPopup";
import Model from "./Model";

export default function EntryDialog({
  kind,
  onClose,
  onSave,
  initial,
  children,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [icon, setIcon] = useState(initial?.icon || "");
  const title = initial ? "Edit category" : "Add " + kind;
  const Icon =
    kind === "income" ? ArrowDownLeft : kind === "expense" ? ArrowUpRight : Tag;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!fields.name.trim()) return setError("Enter a name before saving.");
    setBusy(true);
    setError("");
    try {
      const message = await onSave({
        ...initial,
        ...fields,
        name: fields.name.trim(),
        icon,
      });
      if (message) setError(message);
    } catch {
      setError("Couldn’t save. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Model
      kind={kind}
      title={title}
      icon={<Icon size={22} />}
      busy={busy}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          {children}
          <EmojiPickerPopup icon={icon} onSelect={setIcon} />
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="entryActions">
          <button disabled={busy} type="button" onClick={onClose}>
            Cancel
          </button>
          <button disabled={busy} type="submit">
            {busy ? "Saving…" : initial ? "Save changes" : title}
          </button>
        </div>
      </form>
    </Model>
  );
}
