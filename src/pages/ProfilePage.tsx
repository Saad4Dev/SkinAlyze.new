import AccountControls from "../components/AccountControls";
import { useIsDemo } from "../data/workspace";
import { flushSync } from "react-dom";
import { useState } from "react";
import { Download, LogOut, Save, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  profileInitials,
  useWorkspace as useDemo,
  saveWorkspace,
} from "../data/workspace";
import { useAuthStore } from "../context/authStore";
import Assessment from "../components/Assessment";
import { Modal, PageHeading, downloadFile } from "../demo/ui";
function syncDemoAccount() {
  const session = useAuthStore.getState();
  if (session.token === "local-demo" && session.user) {
    session.updateUser({ ...session.user, name: useDemo.getState().name });
  }
}

export default function ProfilePage() {
  const s = useDemo();
  const isDemo = useIsDemo();
  const [assessment, setAssessment] = useState(false);
  const [name, setName] = useState(s.name);
  const [skinType, setSkinType] = useState(s.skinType);
  const [concerns, setConcerns] = useState(s.concerns);
  const [saved, setSaved] = useState(false);
  const [reset, setReset] = useState(false);
  const navigate = useNavigate();
  return (
    <>
      <PageHeading
        eyebrow="YOUR SPACE, YOUR WAY"
        title="Profile & settings"
        description="Set your skincare preferences and manage your personal workspace."
      />
      {assessment && <Assessment onClose={() => setAssessment(false)} />}
      <section className="profile-passport">
        <div className="passport-monogram">{profileInitials(s.name)}</div>
        <div>
          <p className="eyebrow">YOUR SKIN PASSPORT</p>
          <h2>
            {s.skinType || "Your starting point"} ·{" "}
            {s.concerns[0] || "Everyday care"}
          </h2>
          <p>{s.name}</p>
        </div>
        <button
          className="button secondary"
          onClick={() => setAssessment(true)}
        >
          {s.assessmentDraft ? "Continue assessment" : "Take skin assessment"}
        </button>
      </section>
      <div className="two-col">
        <form
          className="panel form-stack profile-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const profile = { name: name.trim(), skinType, concerns };
            const confirmed = await saveWorkspace("profile", profile, () =>
              s.setProfile(profile),
            );
            if (confirmed) syncDemoAccount();
            setSaved(confirmed);
          }}
        >
          <h2>Your skin profile</h2>
          {saved && (
            <p role="status" className="success">
              Your preferences are saved.
            </p>
          )}
          <label>
            Your name
            <input
              required
              maxLength={60}
              pattern={".*\\S.*"}
              title="Enter at least one non-space character"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
            />
          </label>
          <label>
            Skin type
            <select
              required
              value={skinType}
              onChange={(e) => {
                setSkinType(e.target.value);
                setSaved(false);
              }}
            >
              <option value="" disabled>
                Choose your skin type
              </option>
              {["Combination", "Dry", "Oily", "Normal", "Sensitive"].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </label>
          <fieldset>
            <legend>What would you like to focus on?</legend>
            <div className="concern-options">
              {[
                "Hydration",
                "Uneven texture",
                "Breakouts",
                "Dullness",
                "Sensitivity",
                "Fine lines",
              ].map((c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={concerns.includes(c)}
                    onChange={() => {
                      setConcerns(
                        concerns.includes(c)
                          ? concerns.filter((x) => x !== c)
                          : [...concerns, c],
                      );
                      setSaved(false);
                    }}
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
          <button className="button primary" type="submit">
            <Save size={16} />
            Save profile
          </button>
        </form>
        <div>
          {isDemo ? (
            <section className="panel form-stack">
              <h2>Your data & session</h2>
              <button
                className="button secondary"
                onClick={() =>
                  downloadFile(
                    "SkinAlyze-local-data.json",
                    JSON.stringify(
                      {
                        profile: {
                          name: s.name,
                          skinType: s.skinType,
                          concerns: s.concerns,
                        },
                        products: s.products,
                        logs: s.logs,
                        goals: s.goals,
                        analyses: s.analyses,
                        routineHistory: s.routineHistory,
                        saved: s.saved,
                      },
                      null,
                      2,
                    ),
                    "application/json",
                  )
                }
              >
                <Download size={16} />
                Export my data
              </button>
              <button
                className="button secondary"
                onClick={() => setReset(true)}
              >
                <Trash2 size={16} />
                Reset Preview
              </button>
              <button
                className="text-link"
                onClick={() => {
                  // Finish the auth guard update before clearing its return route.
                  flushSync(() => useAuthStore.getState().logout());
                  navigate("/login", { replace: true, state: null });
                }}
              >
                <LogOut size={16} />
                Leave workspace
              </button>
              <small className="muted">
                Leaving keeps your local activity for your next visit. Reset
                Preview restores the original sample workspace.
              </small>
            </section>
          ) : (
            <AccountControls />
          )}
        </div>
      </div>
      {reset && (
        <Modal title="Reset Preview?" onClose={() => setReset(false)}>
          <p>
            This replaces your preview changes with a fresh, date-relative
            sample profile, journal, goals, reports and product shelf on this
            device. Private accounts are not affected.
          </p>
          <div className="dialog-actions">
            <button
              className="button secondary"
              onClick={() => setReset(false)}
            >
              Keep my data
            </button>
            <button
              className="button danger"
              onClick={() => {
                s.reset();
                syncDemoAccount();
                const defaults = useDemo.getState();
                setName(defaults.name);
                setSkinType(defaults.skinType);
                setConcerns(defaults.concerns);
                setSaved(false);
                setReset(false);
              }}
            >
              Restore sample preview
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
