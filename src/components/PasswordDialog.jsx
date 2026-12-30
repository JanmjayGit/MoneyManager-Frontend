import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AppContext } from "../context/AppContext";
import api from "../util/axiosConfig";
import routes from "../util/apiEndpoints";

export default function PasswordDialog({ dialog }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { clearUser } = useContext(AppContext);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const { currentPassword, newPassword, confirm } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    if (newPassword !== confirm)
      return setError("The new passwords don’t match.");
    if (newPassword === currentPassword)
      return setError("Choose a different password.");
    if (
      !newPassword.trim() ||
      new TextEncoder().encode(newPassword).length > 72
    )
      return setError("Choose a nonblank password of up to 72 bytes.");
    setBusy(true);
    setError("");
    try {
      await api.put(routes.CHANGE_PASSWORD, { currentPassword, newPassword });
      dialog.current.close();
      clearUser();
      navigate("/login", { replace: true });
      toast.success("Password changed. Sign in again.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not change your password. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="passwordTitle"
      className="passwordDialog"
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={(e) => {
        e.currentTarget.querySelector("form").reset();
        setError("");
      }}
    >
      <h2 id="passwordTitle">Change password</h2>
      <form onSubmit={submit}>
        <label>
          Current password
          <input
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          New password
          <input
            type="password"
            name="newPassword"
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            name="confirm"
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>
        <p>
          Use at least 8 characters. Changing your password signs you out on all
          devices.
        </p>
        {error && <p role="alert">{error}</p>}
        <div>
          <button
            type="button"
            disabled={busy}
            onClick={() => dialog.current.close()}
          >
            Cancel
          </button>
          <button className="pill" disabled={busy}>
            {busy ? "Saving…" : "Save password"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
