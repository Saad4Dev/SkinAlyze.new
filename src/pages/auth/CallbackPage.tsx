import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuthStore } from "../../context/authStore";
import LoginPage from "./LoginPage";
export default function CallbackPage() {
  const auth = useAuthStore();
  const navigate = useNavigate();
  const [token] = useState(
    () =>
      new URLSearchParams(window.location.hash.slice(1)).get("token_hash") ||
      new URLSearchParams(window.location.search).get("token_hash"),
  );
  const [type] = useState(
    () =>
      new URLSearchParams(window.location.hash.slice(1)).get("type") ||
      new URLSearchParams(window.location.search).get("type"),
  );
  const [error, setError] = useState(() => {
    const query = new URLSearchParams(window.location.search),
      fragment = new URLSearchParams(window.location.hash.slice(1));
    return (
      query.get("error_description") || fragment.get("error_description") || ""
    );
  });
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  useEffect(() => {
    if (token || !supabase) return;
    let active = true;
    void supabase.auth.initialize().then(({ error }) => {
      if (active && error)
        setError(
          "This sign-in link is expired, invalid, or belongs to another browser. Request a new email here.",
        );
    });
    return () => {
      active = false;
    };
  }, [token]);
  useEffect(() => {
    if (
      !token &&
      !error &&
      auth.ready &&
      auth.isAuthenticated &&
      !auth.recovering
    )
      navigate("/", { replace: true });
  }, [
    token,
    error,
    auth.ready,
    auth.isAuthenticated,
    auth.recovering,
    navigate,
  ]);
  async function confirm() {
    if (!supabase || !token || !["email", "recovery"].includes(type || "")) {
      setError("This link is invalid. Request a new email.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: type as "email" | "recovery",
      });
      if (error) throw error;
      if (!data.session)
        throw new Error(
          "The link could not establish a session. Request a new email.",
        );
      // Remove the one-use token from the address bar after successful verification.
      window.history.replaceState(window.history.state, "", "/auth/callback");
      if (type === "recovery") useAuthStore.setState({ recovering: true });
      setVerified(true);
      if (type !== "recovery") navigate("/onboarding", { replace: true });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "This link could not be verified. Request a new email.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (auth.recovering && (!token || verified)) return <LoginPage />;
  if (error)
    return (
      <main className="privacy-page panel form-stack">
        <h1>This sign-in link could not be used.</h1>
        <p role="alert" className="error">
          {error}
        </p>
        <p>
          Links expire and can be used once. Request a fresh verification or
          recovery email.
        </p>
        <Link className="button primary" to="/login">
          Back to sign in
        </Link>
      </main>
    );
  if (token)
    return (
      <main className="privacy-page panel form-stack">
        <h1>
          {type === "recovery"
            ? "Recover your SkinAlyze account"
            : "Verify your email address"}
        </h1>
        <p>
          Continue only if you requested this email. The link is single-use and
          expires after 30 minutes.
        </p>
        <button
          className="button primary"
          disabled={busy}
          onClick={() => void confirm()}
        >
          {busy
            ? "Verifying…"
            : type === "recovery"
              ? "Continue password recovery"
              : "Confirm email address"}
        </button>
        <Link to="/login">Back to sign in</Link>
      </main>
    );
  return (
    <main className="privacy-page panel form-stack">
      <h1>Completing sign-in</h1>
      <p role="status">Checking the link and your session…</p>
      <p>
        If the link was opened in another browser, request a fresh one here.
      </p>
      <Link to="/login">Back to sign in</Link>
    </main>
  );
}
