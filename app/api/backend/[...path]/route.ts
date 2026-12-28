import type { NextRequest } from "next/server";
import { callApi, FOREIGN, isForeign, problem, readSession, relay } from "@/lib/school/session";

/** Przekazuje zapytania paneli do API i dokłada token z ciasteczka. Inne części API nie są stąd dostępne. */
const ALLOWED = ["admin/stats", "admin/admins", "admin/schools", "admin/invites", "admin/game", "admin/accounts", "school/"];
/** Te odpowiedzi zawierają tokeny, więc mają własne trasy w app/api/session. */
const OWN_ROUTES = ["school/teacher/activate", "school/student/login", "school/live/ticket"];

async function handle(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.map(encodeURIComponent).join("/");
  if (path.includes("..") || !ALLOWED.some((prefix) => path.startsWith(prefix)) || OWN_ROUTES.includes(path)) {
    return problem(404, "Nie znaleziono.");
  }
  if (request.method !== "GET" && isForeign(request)) return FOREIGN();
  const { token } = await readSession();
  if (!token) return problem(401, "Zaloguj się ponownie.");
  const body = request.method === "GET" ? "" : await request.text();
  return relay(await callApi(`/api/${path}${request.nextUrl.search}`, { method: request.method, token, body }));
}

export { handle as GET, handle as POST, handle as DELETE };
