export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Jak `formatDateTime`, ale z rokiem i dla czasu UTC, który serwer podaje bez strefy (konta i nadania). */
export const formatUtc = (value: string) =>
  new Date(value.endsWith("Z") ? value : `${value}Z`).toLocaleString("pl-PL", { dateStyle: "medium", timeStyle: "short" });

/** Ostatnia aktywność ucznia. */
export const lastSeen = (value: string | null) => (value ? formatDateTime(value) : "jeszcze nie");

/** Dzień bez godziny, np. „2026-12-26” jako „26 gru”. */
export const formatDay = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });

export const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });

/** Czas nauki: „45 s”, „12 min”, „1 godz. 5 min”. */
export function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} godz. ${minutes % 60} min`;
}

export const formatPercent = (value: number | null) => (value === null ? "–" : `${value}%`);

/** Poziom od 0 do 1 jako „ok. 7 z 10”, tak jak w aplikacji ucznia. */
export const formatLevel = (share: number) => `ok. ${Math.min(10, Math.max(1, Math.round(10 * share)))} z 10`;

/** „1 uczeń”, „2 uczniów”: polska odmiana po liczbie. */
export function plural(count: number, one: string, few: string, many: string) {
  const lastTwo = count % 100;
  const last = count % 10;
  const word = count === 1 ? one : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
  return `${count} ${word}`;
}

export const students = (count: number) => plural(count, "uczeń", "uczniów", "uczniów");
export const tasks = (count: number) => plural(count, "zadanie", "zadania", "zadań");
