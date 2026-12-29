"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const OFFLINE = "Brak połączenia z internetem. Sprawdź sieć i spróbuj ponownie.";

async function send(url: string, method: string, body?: unknown): Promise<Response> {
  try {
    return await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, OFFLINE);
  }
}

async function read<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data?.message ?? "Coś poszło nie tak. Spróbuj ponownie.");
  return data as T;
}

let refreshing: Promise<void> | null = null;

/** Wszystkie zapytania i karty czekają na jedno odnowienie sesji. */
function refresh(rejected: boolean): Promise<void> {
  refreshing ??= (async () => {
    const renew = async () => {
      await read(await send("/api/session/refresh", "POST", { rejected }));
    };
    await (navigator.locks ? navigator.locks.request("domat-szkola-sesja", renew) : renew());
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

function toSignIn() {
  const student = /^\/szkola\/(zadania|gra)/.test(location.pathname);
  location.assign(`${student ? "/szkola/uczen" : "/szkola/logowanie"}?dalej=${encodeURIComponent(location.pathname)}`);
}

async function authorised(url: string, method: string, body?: unknown): Promise<Response> {
  let response = await send(url, method, body);
  // Pierwsza próba wystarcza po zwykłym wygaśnięciu; druga, gdy API odrzuciło token, który wygląda na ważny.
  for (const rejected of [false, true]) {
    if (response.status !== 401) break;
    try {
      await refresh(rejected);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) toSignIn();
      throw error;
    }
    response = await send(url, method, body);
  }
  if (response.status === 401) toSignIn();
  return response;
}

/** Zapytanie do API jako zalogowana osoba. */
export async function api<T = unknown>(method: "GET" | "POST" | "DELETE", path: string, body?: unknown): Promise<T> {
  return read<T>(await authorised(`/api/backend/${path}`, method, body));
}

/** Trasa sesji, która wymaga zalogowania (bilet do pokoju na żywo). */
export async function sessionCall<T>(path: string, body: unknown): Promise<T> {
  return read<T>(await authorised(`/api/session/${path}`, "POST", body));
}

/** Logowanie i aktywacja: 401 to po prostu błędne dane. */
export async function signIn(path: "login" | "activate" | "student", body: unknown): Promise<{ home: string }> {
  return read(await send(`/api/session/${path}`, "POST", body));
}

export async function signOut(student: boolean) {
  await send("/api/session/logout", "POST").catch(() => undefined);
  location.assign(student ? "/szkola/uczen" : "/szkola/logowanie");
}

export const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : "Coś poszło nie tak. Spróbuj ponownie.";

/** Dane ekranu z API. `path` równe null oznacza „jeszcze nie pytaj”. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    if (path === null) return;
    const turn = ++latest.current;
    try {
      const fresh = await api<T>("GET", path);
      if (turn !== latest.current) return;
      setData(fresh);
      setError(null);
    } catch (problem) {
      if (turn === latest.current) setError(messageOf(problem));
    }
  }, [path]);

  useEffect(() => {
    setData(null);
    setError(null);
    void reload();
    return () => {
      latest.current++;
    };
  }, [reload]);

  return { data, error, reload, setData };
}

/** Jedna akcja naraz: blokuje przycisk, a błąd zamienia na komunikat. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, run, setError };
}
