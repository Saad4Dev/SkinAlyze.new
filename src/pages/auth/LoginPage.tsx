import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import { useDemo } from "../../demo/store";
import { useAuthStore } from "../../context/authStore";
import WelcomeFeatures from "../../components/WelcomeFeatures";
import { Brand } from "../../components/Brand";
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const s = useDemo();
  const [name, setName] = useState("");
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
            <button
              className="button primary full-width"
              onClick={() => enter()}
            >
              Explore preview
              <ArrowRight size={18} />
            </button>
            <div className="divider">OR MAKE IT PERSONAL</div>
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
                Create a personal profile
                <ArrowRight size={17} />
              </button>
            </form>
            <p className="privacy-note">
              <ShieldCheck size={17} />
              No account required. Your data stays on this device.
            </p>
            <p className="auth-bottom">
              {register ? "Already explored?" : "New to thoughtful skincare?"}{" "}
              <Link to={register ? "/login" : "/register"}>
                {register ? "Enter your workspace" : "Start your journey"}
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
