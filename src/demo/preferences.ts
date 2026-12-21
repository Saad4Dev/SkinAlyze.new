import { useWorkspace as useDemo } from "../data/workspace";
/** Keep small UI preferences in the same resettable, local-only demo state. */
export function usePreference<T extends string | number>(
  key: string,
  choices: readonly T[],
  fallback: T,
): [T, (value: string | number) => void] {
  const selected = useDemo((s) => s.preferences[key]);
  const setPreference = useDemo((s) => s.setPreference);
  return [
    choices.includes(selected as T) ? (selected as T) : fallback,
    (value) => {
      if (choices.includes(value as T)) setPreference(key, value);
    },
  ];
}
