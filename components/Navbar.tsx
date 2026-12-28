import React from "react";
import Link from "next/link";
import { DoMatLogo } from "./DoMatLogo";
import { HolidayLights } from "./HolidayTheme";

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1120]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none">
          <DoMatLogo variant="full" />
        </Link>

        <nav className="order-last hidden w-full items-center justify-center gap-7 md:flex xl:order-none xl:w-auto text-sm font-medium text-slate-300">
          <Link href="/#o-projekcie" className="hover:text-white transition">
            O projekcie
          </Link>
          <Link
            href="/dla-szkol"
            className="text-pink-300 hover:text-pink-200 font-semibold transition"
          >
            Narzędzia dla szkół
          </Link>
          <Link href="/#zespol" className="hover:text-white transition">
            Zespół
          </Link>
          <Link href="/#partnerzy" className="hover:text-white transition">
            Partnerzy
          </Link>
          <Link href="/#faq" className="hover:text-white transition">
            FAQ
          </Link>
          <Link href="/#kontakt" className="hover:text-white transition">
            Kontakt
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/szkola"
            className="inline-flex whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs sm:px-4 sm:text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            Panel szkoły
          </Link>
          <Link
            href="https://app.do-mat.pl"
            className="hidden sm:inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            Logowanie
          </Link>
          <Link
            href="https://app.do-mat.pl"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-600 via-indigo-500 to-pink-500 px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm font-bold text-white shadow-lg shadow-pink-500/25 hover:opacity-95 transition"
          >
            <span className="sm:hidden">Aplikacja</span>
            <span className="hidden sm:inline">Przejdź do wersji beta aplikacji</span>
            <span aria-hidden="true" className="hidden sm:inline">→</span>
          </Link>
        </div>
      </div>
      <HolidayLights />
    </header>
  );
};
