"use client";

import React from "react";
import Link from "next/link";
import { DoMatLogo } from "@/components/DoMatLogo";
import { HolidayLights } from "@/components/HolidayTheme";
import { signOut } from "@/lib/school/api";
import { Button } from "./ui";

/** Rama ekranów szkolnych: tło, górny pasek i stopka z informacją o danych. */
export function Shell({
  home, title, who, student = false, narrow = false, children,
}: {
  /** Adres pod logo. Bez niego (ekrany logowania) nie ma też wylogowania. */
  home?: string;
  title?: string;
  who?: string;
  student?: boolean;
  narrow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute top-1/2 -right-40 h-[520px] w-[520px] rounded-full bg-pink-600/20 blur-[140px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B1120]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href={home ?? "/"} aria-label={home ? "Ekran główny" : "Strona główna DoMat"} className="shrink-0">
            <DoMatLogo variant="full" />
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            {title && <span className="hidden text-sm font-semibold text-pink-300 sm:block">{title}</span>}
            {who && <span className="truncate text-sm font-bold text-white">{who}</span>}
            {home && <Button small look="secondary" className="shrink-0" onClick={() => void signOut(student)}>Wyloguj</Button>}
          </div>
        </div>
        <HolidayLights />
      </header>

      <main className={`mx-auto w-full flex-1 px-4 py-10 sm:px-6 lg:px-8 ${narrow ? "max-w-2xl" : "max-w-7xl"}`}>{children}</main>

      <SchoolFooter />
    </div>
  );
}

function SchoolFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#080D19] py-6">
      <div className="mx-auto max-w-7xl px-4 text-xs leading-relaxed text-slate-400 sm:px-6 lg:px-8">
        <p>
          <strong className="text-slate-300">Dane uczniów:</strong> zapisujemy alias, PIN w postaci skrótu (hash) i przebieg nauki,
          bez imion i e-maili. O danych uczniów decyduje szkoła, a DoMat przetwarza je na jej zlecenie. Dane klasy usuwamy po 12
          miesiącach od przeniesienia jej do archiwum albo od razu, gdy usunie ją nauczyciel.{" "}
          <Link href="/polityka-prywatnosci#szkoly" className="underline hover:text-white">Więcej o prywatności</Link>
        </p>
      </div>
    </footer>
  );
}
