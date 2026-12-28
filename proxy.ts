import { NextResponse, type NextRequest } from "next/server";
import { homeOf, readClaims, TOKEN_COOKIE, type Role } from "@/lib/school/token";

/** Kto może otworzyć ekran. Wygrywa pierwszy pasujący początek adresu, więc dokładniejszy stoi wyżej. */
const RULES: [prefix: string, roles: Role[]][] = [
  ["/admin/admins", ["SuperAdmin"]],
  ["/admin", ["SuperAdmin", "Admin"]],
  ["/szkola/panel", ["Teacher"]],
  ["/szkola/klasa", ["Teacher"]],
  ["/szkola/na-zywo", ["Teacher"]],
  ["/szkola/zadania", ["Student"]],
  ["/szkola/gra", ["Student"]],
];

/** Zalogowany omija tylko formularz swojej roli. Wybór wejścia (/szkola) widzi zawsze każdy. */
const SIGN_IN = ["/szkola/logowanie", "/szkola/uczen"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const claims = readClaims(request.cookies.get(TOKEN_COOKIE)?.value);
  // Token nauczyciela odnawia się sam, token ucznia nie.
  const roles = claims && (claims.expiresAt > Date.now() || !claims.roles.includes("Student")) ? claims.roles : [];

  if (SIGN_IN.includes(pathname)) {
    const ownForm = roles.includes("Student") === (pathname === "/szkola/uczen");
    return roles.length > 0 && ownForm && !search ? NextResponse.redirect(new URL(homeOf(roles), request.url)) : NextResponse.next();
  }

  const rule = RULES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!rule) return NextResponse.next();
  if (roles.length === 0) {
    const target = new URL(rule[1].includes("Student") ? "/szkola/uczen" : "/szkola/logowanie", request.url);
    target.searchParams.set("dalej", pathname);
    return NextResponse.redirect(target);
  }
  return roles.some((role) => rule[1].includes(role))
    ? NextResponse.next()
    : NextResponse.rewrite(new URL("/brak-dostepu", request.url), { status: 403 });
}

export const config = { matcher: ["/admin/:path*", "/szkola/:path*"] };
