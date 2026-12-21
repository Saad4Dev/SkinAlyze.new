import { useState } from "react";
import { accountRequest } from "../data/accountStore";
export default function GoalHistory({ id }: { id: string }) {
  const [rows, setRows] = useState<
    { progress: number; recorded_at: string }[] | null
  >(null);
  const [error, setError] = useState("");
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open && !rows)
          void accountRequest<{ progress: number; recorded_at: string }[]>(
            `goals/${id}/progress`,
          )
            .then(setRows)
            .catch(() =>
              setError(
                "Progress history could not load. Close and reopen to retry.",
              ),
            );
      }}
    >
      <summary>Progress history</summary>
      {error ? (
        <p role="alert">{error}</p>
      ) : rows ? (
        rows.map((r, i) => (
          <p key={i}>
            {new Date(r.recorded_at).toLocaleString()} · {r.progress} check-ins
          </p>
        ))
      ) : (
        <p role="status">Loading progress…</p>
      )}
    </details>
  );
}
