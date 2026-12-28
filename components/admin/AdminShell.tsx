"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shell } from "@/components/school/Shell";
import { FOCUS } from "@/components/school/buttonClass";
import type { Role } from "@/lib/school/token";
import { useRoles } from "./Roles";

const TABS: [href: string, label: string, role?: Role][] = [
  ["/admin", "Statystyki"],
  ["/admin/schools", "Szkoły"],
  ["/admin/pass", "Karnet, sklep i Arena", "SuperAdmin"],
  ["/admin/accounts", "Konta uczniów", "SuperAdmin"],
  ["/admin/admins", "Administratorzy", "SuperAdmin"],
  // Nauczyciel z rolą admina loguje się prosto tutaj, więc stąd przechodzi do swoich klas.
  ["/szkola/panel", "Moje klasy", "Teacher"],
];

/** Rama panelu admina z zakładkami dla ról zalogowanej osoby. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const roles = useRoles();
  return (
    <Shell home="/admin" title="Panel admina">
      <nav aria-label="Panel admina" className="mb-8 inline-flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-slate-900/70 p-1">
        {TABS.filter(([, , role]) => !role || roles.includes(role)).map(([href, label]) => {
          const current = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${FOCUS} ${
                current ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {children}
    </Shell>
  );
}
