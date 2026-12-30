import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import "./entryDialog.css";

export default function Model({
  kind,
  title,
  icon,
  busy,
  onClose,
  children,
  descriptionId,
}) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    el.querySelector("[data-initial-focus]")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="entryDialog"
      data-kind={kind}
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="entryHeading">
        <span aria-hidden="true">{icon}</span>
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close"
        >
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
