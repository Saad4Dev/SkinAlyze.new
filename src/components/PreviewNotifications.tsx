import { useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useDemo, today } from "../demo/store";
import { Modal } from "../demo/ui";

export default function PreviewNotifications() {
  const s = useDemo();
  const [open, setOpen] = useState(false);
  const date = today();
  const completed = s.goals.filter((g) => g.current >= g.target);
  const tasks = Object.values(s.routineDate === date ? s.routine : {}).filter(
    Boolean,
  ).length;
  const items = [
    {
      id: `routine-${date}`,
      title: "A little time for your daily ritual",
      text: `${tasks} steps completed today. Continue your morning or evening checklist.`,
      to: "/products",
    },
    {
      id: `journal-${date}`,
      title: s.logs.some((l) => l.date === date)
        ? "Your daily check-in is saved"
        : "Make room for today’s check-in",
      text: `${s.logs.length} journal entries in your preview. Revisit or add your observations.`,
      to: "/daily-log",
    },
    ...completed.map((g) => ({
      id: `goal-${g.id}`,
      title: "A goal worth celebrating",
      text: `${g.name}: ${g.current} of ${g.target} check-ins.`,
      to: "/goals",
    })),
    ...(s.analyses[0]
      ? [
          {
            id: s.analyses[0].id,
            title: "Your latest sample reflection",
            text: `${new Date(s.analyses[0].date).toLocaleDateString()} · Illustrative history, not a skin measurement.`,
            to: "/analysis",
          },
        ]
      : []),
  ].filter((item) => !s.preferences[`notification-dismissed-${item.id}`]);
  const unread = items.filter(
    (item) => !s.preferences[`notification-read-${item.id}`],
  ).length;
  return (
    <>
      <button
        className="button secondary"
        aria-label={`Notifications, ${unread} unread`}
        onClick={() => setOpen(true)}
      >
        <Bell size={17} />
        <span>{unread}</span>
      </button>
      {open && (
        <Modal title="Preview notifications" onClose={() => setOpen(false)}>
          <p>
            Sample reminders from your journal, routine and goals. Changes stay
            on this device.
          </p>
          {!!unread && (
            <button
              className="text-link"
              onClick={() =>
                items.forEach((item) =>
                  s.setPreference(`notification-read-${item.id}`, "yes"),
                )
              }
            >
              <Check size={15} />
              Mark all as read
            </button>
          )}
          {items.map((item) => (
            <article key={item.id} className="panel form-stack">
              <Link
                to={item.to}
                onClick={() => {
                  s.setPreference(`notification-read-${item.id}`, "yes");
                  setOpen(false);
                }}
              >
                <strong>{item.title}</strong>
              </Link>
              <p>{item.text}</p>
              <small>
                {s.preferences[`notification-read-${item.id}`]
                  ? "Read"
                  : "Unread"}{" "}
                · Sample activity
              </small>
              <div className="dialog-actions">
                <button
                  className="text-link"
                  onClick={() =>
                    s.setPreference(
                      `notification-read-${item.id}`,
                      s.preferences[`notification-read-${item.id}`]
                        ? ""
                        : "yes",
                    )
                  }
                >
                  Mark as{" "}
                  {s.preferences[`notification-read-${item.id}`]
                    ? "unread"
                    : "read"}
                </button>
                <button
                  className="icon-button"
                  aria-label={`Dismiss ${item.title}`}
                  onClick={() =>
                    s.setPreference(`notification-dismissed-${item.id}`, "yes")
                  }
                >
                  <X size={16} />
                </button>
              </div>
            </article>
          ))}
          {!items.length && (
            <p>You’re all caught up. New reminders appear with new activity.</p>
          )}
        </Modal>
      )}
    </>
  );
}
