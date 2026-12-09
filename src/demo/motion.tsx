import { useEffect, useRef, useState, ReactNode } from "react";
export function useAnimatedValue(value: number, fromPrevious = false) {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const [number, setNumber] = useState(
    fromPrevious || reduceMotion ? value : 0,
  );
  const displayed = useRef(number);
  useEffect(() => {
    if (reduceMotion) {
      setNumber(value);
      displayed.current = value;
      return;
    }
    let frame: number;
    const start = performance.now();
    const from = displayed.current;
    if (value === from) return;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 850);
      displayed.current = Math.round(
        from + (value - from) * (1 - Math.pow(1 - p, 3)),
      );
      setNumber(displayed.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion]);
  return reduceMotion ? value : number;
}

export function AnimatedNumber({
  value,
  fromPrevious = false,
}: {
  value: number;
  fromPrevious?: boolean;
}) {
  const number = useAnimatedValue(value, fromPrevious);
  return <ScoreNumber value={value} displayed={number} />;
}

export function ScoreNumber({
  value,
  displayed,
}: {
  value: number;
  displayed: number;
}) {
  return (
    <span>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{displayed}</span>
    </span>
  );
}
export function AnimatedProgress({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const displayed = useAnimatedValue(value);
  return (
    <progress
      aria-label={label}
      aria-valuenow={value}
      max={max}
      value={displayed}
    />
  );
}
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: "0px 0px -20px 0px" },
    );
    for (const section of el.querySelectorAll("section")) {
      if (section.getBoundingClientRect().top > window.innerHeight - 20) {
        section.classList.add("reveal-wait");
        observer.observe(section);
      }
    }
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
