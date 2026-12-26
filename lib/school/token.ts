/** Odczyt tokenu bez sprawdzania podpisu: tylko do wyboru ekranu. O dostępie do danych zawsze decyduje API. */
export type Role = "SuperAdmin" | "Admin" | "Teacher" | "Student";

export const TOKEN_COOKIE = "domat_szkola";

const ROLES: Role[] = ["SuperAdmin", "Admin", "Teacher", "Student"];

export function readClaims(token: string | undefined): { roles: Role[]; expiresAt: number } | null {
  try {
    const part = token!.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(part));
    const found: unknown[] = [
      payload.role ?? payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
    ].flat();
    return { roles: ROLES.filter((role) => found.includes(role)), expiresAt: Number(payload.exp) * 1000 };
  } catch {
    return null;
  }
}

/** Ekran główny po zalogowaniu. */
export function homeOf(roles: Role[]) {
  if (roles.includes("Student")) return "/szkola/zadania";
  if (roles.includes("SuperAdmin") || roles.includes("Admin")) return "/admin";
  return "/szkola/panel";
}
