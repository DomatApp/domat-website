import "server-only";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { readClaims, TOKEN_COOKIE, type Role } from "./token";

/**
 * Sesja szkolna strony. Tokeny leżą w ciasteczkach httpOnly, więc skrypty na stronie nigdy ich nie widzą,
 * a przeglądarka rozmawia z API tylko przez trasy w app/api.
 */
export const API_URL = (process.env.DOMAT_API_URL || "https://api.do-mat.pl").replace(/\/+$/, "");

const REFRESH_COOKIE = "domat_szkola_refresh";
const STAFF_SECONDS = 14 * 24 * 60 * 60; // tyle żyje refresh token w API
const STUDENT_SECONDS = 10 * 60 * 60; // tyle żyje token ucznia

const shared = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;

export async function saveStaff(tokens: { token: string; refreshToken: string }) {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, tokens.token, { ...shared, path: "/", maxAge: STAFF_SECONDS });
  jar.set(REFRESH_COOKIE, tokens.refreshToken, { ...shared, path: "/api/session", maxAge: STAFF_SECONDS });
}

export async function saveStudent(token: string) {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, token, { ...shared, path: "/", maxAge: STUDENT_SECONDS });
  jar.set(REFRESH_COOKIE, "", { ...shared, path: "/api/session", maxAge: 0 });
}

export async function clearSession() {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, "", { ...shared, path: "/", maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { ...shared, path: "/api/session", maxAge: 0 });
}

export async function readSession() {
  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value;
  return { token, refreshToken: jar.get(REFRESH_COOKIE)?.value, claims: readClaims(token) };
}

export function rolesOf(token: string): Role[] {
  return readClaims(token)?.roles ?? [];
}

/** Zapytanie do API. Brak odpowiedzi zamienia na 502 z komunikatem dla człowieka. */
export async function callApi(path: string, init: { method: string; token?: string; body?: string }): Promise<Response> {
  const headers: Record<string, string> = {};
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  if (init.body) headers["Content-Type"] = "application/json";
  try {
    return await fetch(`${API_URL}${path}`, {
      method: init.method,
      headers,
      body: init.body || undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return problem(502, "Serwer DoMat chwilowo nie odpowiada. Spróbuj ponownie za chwilę.");
  }
}

export function problem(status: number, message: string) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Zmiany wolno wysyłać tylko z naszej strony, bo ciasteczko dołącza się samo także do cudzych formularzy. */
export function isForeign(request: NextRequest | Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !origin || new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export const FOREIGN = () => problem(403, "Odśwież stronę i spróbuj ponownie.");

/** Odpowiedź API dla przeglądarki: kod, JSON i nic więcej. */
export async function relay(response: Response) {
  const text = await response.text();
  if (response.ok) {
    return new Response(text || "{}", {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  return problem(response.status, messageOf(text) ?? defaultMessage(response.status));
}

function messageOf(text: string): string | undefined {
  try {
    const message = JSON.parse(text)?.message;
    // „One or more errors occurred!” to komunikat biblioteki, nie nasz.
    return typeof message === "string" && !message.startsWith("One or more") ? message : undefined;
  } catch {
    return undefined;
  }
}

function defaultMessage(status: number) {
  if (status === 401) return "Zaloguj się ponownie.";
  if (status === 403) return "To konto nie ma dostępu do tej części.";
  if (status < 500) return "Sprawdź wpisane dane i spróbuj ponownie.";
  return "Coś poszło nie tak po stronie serwera. Spróbuj ponownie za chwilę.";
}
