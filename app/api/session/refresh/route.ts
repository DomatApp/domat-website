import { callApi, clearSession, FOREIGN, isForeign, problem, readSession, rolesOf, saveStaff } from "@/lib/school/session";

/** Nowy token nauczyciela po wygaśnięciu poprzedniego. */
export async function POST(request: Request) {
  if (isForeign(request)) return FOREIGN();
  const { claims, refreshToken } = await readSession();
  const { rejected } = await request.json().catch(() => ({ rejected: false }));
  // Inna karta mogła odnowić sesję przed chwilą, a jednego refresh tokenu nie da się użyć dwa razy.
  if (!rejected && claims && claims.expiresAt > Date.now() + 30_000) return Response.json({});
  if (!refreshToken) {
    await clearSession();
    return problem(401, "Zaloguj się ponownie.");
  }

  const response = await callApi("/api/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) });
  // Awaria serwera to nie powód, żeby wylogować.
  if (response.status >= 500) return problem(502, "Serwer DoMat chwilowo nie odpowiada. Spróbuj ponownie za chwilę.");
  const tokens = response.ok ? await response.json() : null;
  if (!tokens || rolesOf(tokens.token).length === 0) {
    await clearSession();
    return problem(401, "Zaloguj się ponownie.");
  }
  await saveStaff(tokens);
  return Response.json({});
}
