import { callApi, FOREIGN, isForeign, problem, rolesOf, saveStaff } from "@/lib/school/session";
import { homeOf } from "@/lib/school/token";

/** Logowanie nauczyciela i admina tym samym kontem, co w aplikacji. */
export async function POST(request: Request) {
  if (isForeign(request)) return FOREIGN();
  const { email, password } = await request.json().catch(() => ({}));
  const response = await callApi("/api/auth/login/", { method: "POST", body: JSON.stringify({ email, password }) });
  if (response.status === 401) {
    return problem(401, "Nieprawidłowy e-mail lub hasło. Po 5 błędnych próbach konto szkolne blokuje się na 5 minut.");
  }
  // Zbanowane konto: serwer podaje, do kiedy i dlaczego.
  if (response.status === 403) return problem(403, (await response.json().catch(() => null))?.message ?? "To konto jest zablokowane.");
  if (!response.ok) return problem(response.status < 500 ? 400 : 502, "Nie udało się zalogować. Spróbuj ponownie za chwilę.");

  const tokens = await response.json();
  const roles = rolesOf(tokens.token);
  if (roles.length === 0) {
    // Sesja nie będzie używana, więc nie zostaje w bazie.
    await callApi("/api/auth/logout", {
      method: "POST", token: tokens.token, body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    return problem(403, "To konto nie ma jeszcze dostępu do panelu. Nauczyciel musi użyć kodu aktywacyjnego.");
  }
  await saveStaff(tokens);
  return Response.json({ home: homeOf(roles) });
}
