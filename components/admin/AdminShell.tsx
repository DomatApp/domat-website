"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shell } from "@/components/school/Shell";
import { FOCUS } from "@/components/school/buttonClass";

const TABS = [
  ["/admin", "Statystyki"],
  ["/admin/schools", "Szkoły"],
] as const;

/** Rama panelu admina: te same zakładki na każdym ekranie. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <Shell home="/admin" title="Panel admina">
      <nav aria-label="Panel admina" className="mb-8 inline-flex gap-1 rounded-2xl border border-white/10 bg-slate-900/70 p-1">
        {TABS.map(([href, label]) => {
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
