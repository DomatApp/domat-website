"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Notatki nauczyciela przy aliasach, np. numer z dziennika. Zostają w tej przeglądarce:
 * nie ma ich w bazie, w zapytaniach do serwera ani w eksporcie CSV.
 */
const KEY = "domat-szkola-notatki";

function load(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

function store(notes: Record<string, string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
  } catch {
    // Tryb prywatny może blokować zapis; notatka działa wtedy do zamknięcia karty.
  }
}

export function useNotes() {
  const [notes, setNotes] = useState<Record<string, string>>({});
  useEffect(() => setNotes(load()), []);

  const setNote = useCallback((studentId: string, text: string) => {
    const next = load();
    if (text.trim()) next[studentId] = text.trim().slice(0, 60);
    else delete next[studentId];
    store(next);
    setNotes(next);
  }, []);

  return { notes, setNote };
}

export function forgetNotes(studentIds: string[]) {
  const next = load();
  for (const id of studentIds) delete next[id];
  store(next);
}
