import { useState } from "react";
import { supabase, emailAuthEnabled } from "../lib/supabase";
export default function AccountCredentials() {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function update(kind: "password" | "email") {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (kind === "password" && password !== repeat)
        throw new Error("The passwords do not match.");
      const { error } = await supabase!.auth.updateUser(
        kind === "password" ? { password } : { email },
      );
      if (error) throw error;
      setPassword("");
      setRepeat("");
      setEmail("");
      setNotice(
        kind === "password"
          ? "Your password has been updated."
          : "Check your current and new inboxes to confirm the email change.",
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "This change could not be saved. Sign out and sign in again, then retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h3>Sign-in details</h3>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="success">
          {notice}
        </p>
      )}
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          void update("password");
        }}
      >
        <label>
          New password
          <input
            type="password"
            required
            minLength={10}
            maxLength={128}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label>
          Repeat new password
          <input
            type="password"
            required
            minLength={10}
            maxLength={128}
            autoComplete="new-password"
            value={repeat}
            onChange={(e) => setRepeat(e.target.value)}
          />
        </label>
        <button className="button secondary" disabled={busy}>
          Change password
        </button>
        <small>
          For your security, sign out and back in before making this change if
          prompted.
        </small>
      </form>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          void update("email");
        }}
      >
        <label>
          New email address
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button
          className="button secondary"
          disabled={busy || !emailAuthEnabled}
        >
          Change email address
        </button>
        {!emailAuthEnabled && (
          <small>
            Email changes will be available when verification emails are
            enabled.
          </small>
        )}
      </form>
    </>
  );
}
