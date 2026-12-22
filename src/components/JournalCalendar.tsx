import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Log } from "../demo/store";
import { today } from "../demo/store";
export default function JournalCalendar({
  selected,
  logs,
  onSelect,
}: {
  selected: string;
  logs: Log[];
  onSelect: (date: string) => void;
}) {
  const [month, setMonth] = useState(() => selected.slice(0, 7));
  useEffect(() => setMonth(selected.slice(0, 7)), [selected]);
  const [year, number] = month.split("-").map(Number);
  const first = new Date(year, number - 1, 1, 12),
    count = new Date(year, number, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  function move(delta: number) {
    const date = new Date(year, number - 1 + delta, 1, 12);
    setMonth(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
    );
  }
  return (
    <section className="journal-calendar" aria-label="Journal month calendar">
      <div className="calendar-heading">
        <h2>
          {first.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div>
          <button
            className="icon-button"
            type="button"
            aria-label="Previous journal month"
            onClick={() => move(-1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="icon-button"
            type="button"
            aria-label="Next journal month"
            disabled={month >= today().slice(0, 7)}
            onClick={() => move(1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="month-days">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <small key={i}>{d}</small>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`,
            saved = logs.some((l) => l.date === date);
          return (
            <button
              type="button"
              key={date}
              aria-label={`Choose journal date ${date}${saved ? ", saved entry" : ""}`}
              aria-pressed={selected === date}
              disabled={date > today()}
              className={`${selected === date ? "selected" : ""} ${saved ? "logged" : ""}`}
              onClick={() => onSelect(date)}
            >
              {i + 1}
              {saved && <i />}
            </button>
          );
        })}
      </div>
      <p className="calendar-key">
        <i /> A saved moment · Choose a date to revisit
      </p>
      {!logs.length && (
        <p className="calendar-empty">
          Your story starts with your first check-in.
        </p>
      )}
    </section>
  );
}
