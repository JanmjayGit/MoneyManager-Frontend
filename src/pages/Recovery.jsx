import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AppContext } from "../context/AppContext";
import Public from "../components/Public";
import Input from "../components/Input";
import api from "../util/axiosConfig";
import routes from "../util/apiEndpoints";

export default function Recovery({ reset = false }) {
  const navigate = useNavigate();
  const { clearUser } = useContext(AppContext);
  const [token] = useState(() =>
    new URLSearchParams(window.location.hash.slice(1)).get("token"),
  );
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  useEffect(() => {
    if (reset && window.location.hash)
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname,
      );
  }, [reset]);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (reset) {
      if (
        !password.trim() ||
        password.length < 8 ||
        new TextEncoder().encode(password).length > 72
      )
        return setError("Use at least 8 characters and at most 72 bytes.");
      if (password !== confirm) return setError("The passwords don’t match.");
    } else if (!email.trim()) return setError("Enter your account email.");
    setBusy(true);
    setError("");
    try {
      if (reset) {
        await api.post(routes.RESET_PASSWORD, { token, newPassword: password });
        clearUser();
        navigate("/login", { replace: true });
        toast.success("Password reset. Sign in with your new password.");
      } else {
        await api.post(routes.FORGOT_PASSWORD, { email: email.trim() });
        setSent(true);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Couldn’t complete your request. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Public
      title="Account"
      accent="recovery."
      copy={
        reset
          ? "Choose a new password. This will sign you out on all devices."
          : "Enter the email you use for MoneyManager. The reset link expires after 15 minutes."
      }
      heading={
        reset
          ? "Reset password"
          : sent
            ? "Check your email"
            : "Forgot password?"
      }
    >
      {sent ? (
        <p role="status">
          If your email matches an active account, you’ll receive a link
          shortly. Check your spam folder or try again after a minute.
        </p>
      ) : reset && !token ? (
        <p role="alert">Open the link from your email or request a new one.</p>
      ) : (
        <form className="space-y-4" onSubmit={submit}>
          {reset ? (
            <>
              <Input
                label="New password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(t) => setPassword(t.value)}
              />
              <Input
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(t) => setConfirm(t.value)}
              />
            </>
          ) : (
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(t) => setEmail(t.value)}
            />
          )}
          {error && (
            <p role="alert" className="text-red-300">
              {error}
            </p>
          )}
          <button className="w-full py-3" type="submit" disabled={busy}>
            {busy
              ? "Please wait…"
              : reset
                ? "Reset password"
                : "Send reset link"}
          </button>
        </form>
      )}
      <div className="recoveryLinks">
        <Link to="/login">Back to sign in</Link>
        {reset ? (
          <Link to="/forgot-password">Request another link</Link>
        ) : (
          sent && <button onClick={() => setSent(false)}>Try again</button>
        )}
      </div>
    </Public>
  );
}
