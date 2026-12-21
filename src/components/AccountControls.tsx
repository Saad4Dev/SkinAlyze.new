import AccountCredentials from "./AccountCredentials";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useAccount,
  accountRequest,
  clearAccount,
  mutate,
} from "../data/accountStore";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../context/authStore";
import { Modal, downloadFile } from "../demo/ui";
export default function AccountControls() {
  const s = useAccount();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  async function exportData() {
    setPending(true);
    setError("");
    try {
      const data = await accountRequest("export");
      downloadFile(
        "SkinAlyze-account-data.json",
        JSON.stringify(data, null, 2),
        "application/json",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setPending(false);
    }
  }
  async function logout() {
    setPending(true);
    setError("");
    try {
      const { error } = await supabase!.auth.signOut({ scope: "global" });
      if (error) throw error;
      useAuthStore.getState().logout();
      clearAccount();
      navigate("/login", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign out failed.");
    } finally {
      setPending(false);
    }
  }
  async function remove() {
    setPending(true);
    setError("");
    try {
      await accountRequest("account", {
        method: "DELETE",
        body: JSON.stringify({ confirmation }),
      });
      await supabase!.auth.signOut({ scope: "local" });
      useAuthStore.getState().logout();
      clearAccount();
      navigate("/login", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Deletion failed.");
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="panel form-stack">
      <h2>Your data & account</h2>
      <p>{s.email}</p>
      <p>
        Your account records sync privately across your devices. Export
        important information regularly.
      </p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button
        className="button secondary"
        disabled={pending}
        onClick={() => void exportData()}
      >
        Export my data
      </button>
      <p className="muted">
        The export includes your records and photo references. Save photos
        individually from Skin analysis before deleting your account.
      </p>
      <button
        className="button secondary"
        disabled={pending}
        onClick={() => void logout()}
      >
        Sign out of all sessions
      </button>
      <small>
        Sign-out ends sessions across your devices. Some active access can take
        up to ten minutes to expire.
      </small>
      <button
        className="button danger"
        disabled={pending}
        onClick={() => setDeleting(true)}
      >
        Permanently delete account
      </button>
      <Link to="/privacy">Privacy information & consent</Link>
      <AccountCredentials />
      <h3>Notifications</h3>
      {s.notifications.length ? (
        s.notifications.map((n) => (
          <div className="history-row" key={n.id}>
            <span>{n.title}</span>
            <button
              className="text-link"
              onClick={() =>
                void mutate("notifications", { id: n.id, read: !n.read })
              }
            >
              {n.read ? "Mark unread" : "Mark read"}
            </button>
            <button
              className="text-link"
              onClick={() =>
                void mutate(`notifications/${n.id}`, undefined, "DELETE")
              }
            >
              Dismiss
            </button>
          </div>
        ))
      ) : (
        <p className="muted">You’re all caught up.</p>
      )}
      {deleting && (
        <Modal
          title="Permanently delete your account?"
          onClose={() => setDeleting(false)}
        >
          <p>
            Your profile, products, journal, goals, routine history, guidance
            and private photos will be removed. This cannot be undone. Export
            first if you need a copy. Sign out and back in first if your last
            sign-in was more than ten minutes ago.
          </p>
          <label>
            Type DELETE to confirm
            <input
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              autoComplete="off"
            />
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button
            className="button danger"
            disabled={pending || confirmation !== "DELETE"}
            onClick={() => void remove()}
          >
            Delete account permanently
          </button>
        </Modal>
      )}
    </section>
  );
}
