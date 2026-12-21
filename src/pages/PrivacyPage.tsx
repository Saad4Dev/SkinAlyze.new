import { Link } from "react-router-dom";
export default function PrivacyPage() {
  return (
    <main className="privacy-page panel form-stack">
      <h1>Your privacy and choices</h1>
      <p>
        SkinAlyze is a personal skincare journal and education tool, not a
        medical diagnostic service. Do not rely on it for diagnosis or
        treatment. Seek qualified care for concerning changes.
      </p>
      <h2>What we store</h2>
      <p>
        When you create an account, Supabase stores your account details, skin
        profile, concerns, journal, products, goals, routine history,
        preferences and saved guidance. You choose what to record. Avoid
        entering medical records or information about other people.
      </p>
      <h2>Photos and recommendations</h2>
      <p>
        Photos are optional. Before each upload you must consent to private
        storage. The server checks and re-encodes photos, removes metadata and
        limits dimensions. Images are not evaluated by AI and do not produce
        diagnostic scores. Guidance is produced by transparent rules using your
        profile and records. No paid AI provider receives your information.
      </p>
      <h2>Storage and access</h2>
      <p>
        Vercel hosts the application and API. Supabase provides authentication,
        PostgreSQL and private image storage. Account records are restricted to
        their owner. Photo links expire after one minute; anyone you share a
        link with can access it until expiry. Authentication session credentials
        are stored in this browser. Use a trusted device and sign out on shared
        devices.
      </p>
      <h2>Retention and deletion</h2>
      <p>
        Records remain until you delete them or your account. Export your
        records in Settings. Download photos individually before deletion.
        Deleting an analysis removes its photo and associated guidance.
        Permanent account deletion removes your records and stored photos; sign
        in again first if your login is more than ten minutes old.
        Infrastructure providers may retain operational backups or security
        records according to their own policies.
      </p>
      <h2>Guest preview</h2>
      <p>
        Guest data is saved only in this browser and is separate from accounts.
        Anyone using this browser can view it. Reset the guest workspace to
        clear it. Creating an account starts with empty records; guest activity
        is never silently imported.
      </p>
      <h2>Service limitations</h2>
      <p>
        This is a free personal project with bounded storage and no uptime
        guarantee. Supabase Free projects may pause after inactivity. Export
        important records regularly. SkinAlyze does not sell data or include
        advertising trackers.
      </p>
      <p>
        Updated 21 December 2026.{" "}
        <a href="https://supabase.com/privacy">Supabase privacy policy</a> ·{" "}
        <a href="https://vercel.com/legal/privacy-policy">
          Vercel privacy policy
        </a>
      </p>
      <Link className="button secondary" to="/profile">
        Back to workspace
      </Link>
      <Link to="/login">Sign in or explore preview</Link>
    </main>
  );
}
