/** Najwyższy numer z dziennika, jaki przyjmuje API. */
export const MAX_REGISTER_NUMBER = 99;

/** Numery z zapisu „1-12, 14-25”, rosnąco i bez powtórzeń; null, gdy zapis jest niezrozumiały. */
export function parseNumbers(text: string): number[] | null {
  const found = new Set<number>();
  for (const part of text.split(/[,;]/).map((item) => item.trim()).filter(Boolean)) {
    const range = /^(\d{1,2})(?:\s*[-–—]\s*(\d{1,2}))?$/.exec(part);
    if (!range) return null;
    const from = Number(range[1]);
    const to = Number(range[2] ?? range[1]);
    if (from < 1 || to < from) return null;
    for (let number = from; number <= to; number++) found.add(number);
  }
  return found.size > 0 ? [...found].sort((a, b) => a - b) : null;
}

/** Podpowiedź do pola: cała klasa na początek, a potem kolejny wolny numer. */
export function suggestNumbers(aliases: string[], prefix: string): string {
  const taken = aliases
    .filter((alias) => alias.startsWith(prefix) && /^\d+$/.test(alias.slice(prefix.length)))
    .map((alias) => Number(alias.slice(prefix.length)));
  if (taken.length === 0) return "1-25";
  const next = Math.max(...taken) + 1;
  return next <= MAX_REGISTER_NUMBER ? String(next) : "";
}
