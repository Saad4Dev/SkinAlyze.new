import { clearRecovery } from "../../lib/recovery";
import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import { useDemo } from "../../demo/store";
import { useAuthStore } from "../../context/authStore";
import {
  supabase,
  emailAuthEnabled,
  googleAuthEnabled,
} from "../../lib/supabase";
import WelcomeFeatures from "../../components/WelcomeFeatures";
import { Brand } from "../../components/Brand";
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const s = useDemo();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [repeatPassword, setRepeatPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState(
    new URLSearchParams(location.search).get("error_description") || "",
  );
  const auth = useAuthStore();
  useEffect(() => {
    if (
      auth.ready &&
      auth.isAuthenticated &&
      auth.token !== "local-demo" &&
      !auth.recovering
    )
      navigate("/", { replace: true });
  }, [auth.ready, auth.isAuthenticated, auth.token, auth.recovering, navigate]);
  async function submit(recover = false) {
    if (!supabase) return;
    if (recover && !email.trim()) {
      setError("Enter your email address above to request a password reset.");
      return;
    }
    setPending(true);
    setError("");
    setFeedback("");
    try {
      if (auth.recovering) {
        if (password !== repeatPassword)
          throw new Error("The passwords do not match.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        clearRecovery();
        useAuthStore.setState({ recovering: false });
        setFeedback("Password updated.");
        navigate("/", { replace: true });
      } else if (recover) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/auth/callback",
        });
        if (error) throw error;
        setFeedback(
          "If this address is registered, check your email for recovery instructions. Open the link in this browser.",
        );
      } else if (register) {
        if (!consent)
          throw new Error("Please read and accept the privacy information.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name: name.trim(), consent_version: "2026-12-21" },
            emailRedirectTo: window.location.origin + "/auth/callback",
          },
        });
        if (error) throw error;
        setFeedback(
          data.session
            ? "Your account is ready."
            : "Check your email to verify your address, then sign in.",
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed. Try again.");
    } finally {
      setPending(false);
    }
  }
  async function resendVerification() {
    if (!supabase || !emailAuthEnabled || !email) return;
    setPending(true);
    setError("");
    setFeedback("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin + "/auth/callback" },
      });
      if (error) throw error;
      setFeedback(
        "If an account is awaiting verification, a new link has been sent. Open it in this browser.",
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "The verification email could not be sent. Try again later.",
      );
    } finally {
      setPending(false);
    }
  }
  async function google() {
    if (!supabase || !consent) return;
    setPending(true);
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
    if (error) {
      setError(error.message);
      setPending(false);
    }
  }
  const register = location.pathname === "/register";
  function enter(personal = false) {
    if (personal) s.setProfile({ name: name.trim() || s.name });
    useAuthStore
      .getState()
      .login(
        { id: 1, email: "", name: personal ? name.trim() : s.name },
        "local-demo",
      );
    const destination = location.state?.from;
    const returnTo =
      typeof destination === "string" &&
      destination.startsWith("/") &&
      !destination.startsWith("//") &&
      !destination.startsWith("/login") &&
      !destination.startsWith("/register")
        ? destination
        : "/";
    navigate(personal ? "/onboarding" : returnTo, { replace: true });
  }
  return (
    <main className="auth-landing">
      <div className="auth-page">
        <section className="auth-story">
          <Brand />
          <div>
            <span className="tag">
              <Leaf size={14} />A LITTLE CARE GOES A LONG WAY
            </span>
            <h1>
              Your skin.
              <br />
              Your story.
              <br />
              <em>Your kind of care.</em>
            </h1>
            <p>
              A thoughtful space to understand your habits,
              <br />
              build your ritual, and feel good in your skin.
            </p>
          </div>
          <img
            className="welcome-portrait"
            src="/images/welcome-portrait-960.webp"
            srcSet="/images/welcome-portrait-480.webp 480w, /images/welcome-portrait-960.webp 960w"
            sizes="(max-width: 760px) 285px, (max-width: 1500px) 45vw, 620px"
            width="960"
            height="640"
            fetchPriority="high"
            alt="Editorial portrait of a woman gently touching her cheek"
          />
        </section>
        <section className="auth-form">
          <div className="auth-form-inner">
            <p className="eyebrow">WELCOME TO SKINALYZE</p>
            <h2>
              {register
                ? "Make space for yourself."
                : "Good skin habits start here."}
            </h2>
            <p className="subtitle">
              Track daily habits, organise your essentials and explore sample
              skin insights in one personal workspace.
            </p>
            {!auth.recovering && (
              <nav className="account-access" aria-label="Account access">
                <Link
                  className="button secondary"
                  to="/login"
                  aria-current={!register ? "page" : undefined}
                >
                  Sign in
                </Link>
                <Link
                  className="button primary"
                  to="/register"
                  aria-current={register ? "page" : undefined}
                >
                  Create account
                </Link>
              </nav>
            )}
            <button
              className="button secondary full-width"
              onClick={() => enter()}
            >
              Explore preview
              <ArrowRight size={18} />
            </button>
            <div className="divider">YOUR PRIVATE ACCOUNT</div>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              {register && !auth.recovering && (
                <label>
                  Your name
                  <input
                    required
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </label>
              )}
              {!auth.recovering && (
                <label>
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
              )}
              <label>
                {auth.recovering ? "New password" : "Password"}
                <input
                  type="password"
                  required
                  minLength={10}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={
                    register || auth.recovering
                      ? "new-password"
                      : "current-password"
                  }
                />
              </label>
              {auth.recovering && (
                <label>
                  Repeat new password
                  <input
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    autoComplete="new-password"
                    value={repeatPassword}
                    onChange={(e) => setRepeatPassword(e.target.value)}
                  />
                </label>
              )}
              {!auth.recovering && (
                <label className="consent-control">
                  <input
                    type="checkbox"
                    checked={consent}
                    required={register}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  I have read the <Link to="/privacy">privacy information</Link>{" "}
                  and consent to storing my skincare and lifestyle information.
                  Photos require separate consent.
                </label>
              )}
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
              {feedback && (
                <p role="status" className="success">
                  {feedback}
                </p>
              )}
              <button
                className="button primary full-width"
                disabled={
                  pending || !supabase || (register && !emailAuthEnabled)
                }
              >
                {pending
                  ? "Please wait…"
                  : auth.recovering
                    ? "Update password"
                    : register
                      ? "Create account"
                      : "Sign in"}
              </button>
              {!register && !auth.recovering && (
                <button
                  type="button"
                  className="text-link"
                  disabled={pending || !emailAuthEnabled}
                  onClick={() => void submit(true)}
                >
                  Forgot password?
                </button>
              )}
              {!auth.recovering && (
                <>
                  <button
                    type="button"
                    className="text-link"
                    disabled={pending || !emailAuthEnabled || !email}
                    onClick={() => void resendVerification()}
                  >
                    Resend verification email
                  </button>
                  {googleAuthEnabled && supabase && (
                    <button
                      type="button"
                      className="button secondary"
                      disabled={pending || !consent}
                      onClick={() => void google()}
                    >
                      Continue with Google
                    </button>
                  )}
                </>
              )}
            </form>
            {(!supabase || !emailAuthEnabled) && (
              <p className="muted" role="status">
                {!supabase
                  ? "Account services are being configured. The guest preview is available."
                  : "New registrations and email recovery are unavailable until email setup is complete. Existing verified accounts can sign in."}
              </p>
            )}
            <div className="divider">OR PERSONALISE YOUR GUEST PREVIEW</div>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                enter(true);
              }}
            >
              <label>
                What should we call you?
                <input
                  required
                  maxLength={60}
                  pattern={".*\\S.*"}
                  title="Enter at least one non-space character"
                  value={name}
                  placeholder="Your first name"
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <button type="submit" className="button secondary full-width">
                Personalise guest preview
                <ArrowRight size={17} />
              </button>
            </form>
            <p className="privacy-note">
              <ShieldCheck size={17} />
              Guest preview stays on this device. Account data is stored
              privately with Supabase.
            </p>
            <p className="auth-bottom">
              {register ? "Already have an account?" : "New to SkinAlyze?"}{" "}
              <Link to={register ? "/login" : "/register"}>
                {register ? "Sign in" : "Create account"}
              </Link>
            </p>
            <div className="demo-disclaimer">
              Interactive Preview · Skin analysis is simulated.
            </div>
          </div>
        </section>
      </div>
      {!register && <WelcomeFeatures onExplore={() => enter()} />}
    </main>
  );
}
