import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Narzędzia dla szkół i nauczycieli",
  description:
    "Poznaj narzędzia DoMat dla szkół, nauczycieli i ośrodków edukacyjnych. Automatyczna diagnoza klas, indywidualne ścieżki dla uczniów oraz przejrzyste raporty postępów.",
};

const SCHOOL_TOOLS = [
  {
    title: "Diagnoza startowa całej klasy",
    subtitle: "Szybkie rozpoznanie poziomu grupy na początku semestru",
    description:
      "Zamiast tracić pierwsze tygodnie lekcji na sprawdzanie, co uczniowie pamiętają po wakacjach, udostępniasz klasie krótki test diagnostyczny. System w kilkanaście minut tworzy mapę mocnych stron i zaległości każdego ucznia.",
    benefits: [
      "Natychmiastowy obraz poziomu całej klasy",
      "Wykrycie zaległości z poprzednich etapów edukacji",
      "Brak konieczności ręcznego sprawdzania prac",
    ],
    accent: "from-blue-500 to-purple-400",
  },
  {
    title: "Panel Nauczyciela i Analityka Grupy",
    subtitle: "Wszystkie postępy uczniów w jednym przejrzystym miejscu",
    description:
      "W panelu nauczyciela widzisz postępy poszczególnych osób oraz całej grupy w podziale na działy i konkretne umiejętności. Od razu zauważysz, który temat sprawił trudność większości klasy i warto omówić go wspólnie przy tablicy.",
    benefits: [
      "Przejrzyste podsumowanie wyników klasy i pojedynczych uczniów",
      "Wskazanie tematów wymagających wspólnego powtórzenia",
      "Wsparcie w indywidualizacji pracy z uczniem zdolnym i mającym trudności",
    ],
    accent: "from-indigo-500 to-purple-500",
  },
  {
    title: "Automatyczne ścieżki nadrabiania zaległości",
    subtitle: "Indywidualne wsparcie bez dodatkowych godzin po lekcjach",
    description:
      "Gdy uczeń ma braki w podstawach, DoMat automatycznie dobiera dla niego zestaw ćwiczeń wyrównawczych i prowadzi go krok po kroku za pomocą zrozumiałych podpowiedzi. Nauczyciel widzi postęp bez konieczności układania osobnych kart pracy dla każdego.",
    benefits: [
      "Zadania dopasowane do poziomu konkretnego ucznia",
      "Wskazówki krok po kroku zamiast gotowych rozwiązań",
      "Większa samodzielność i pewność siebie uczniów na lekcjach",
    ],
    accent: "from-pink-500 to-rose-500",
  },
  {
    title: "Raporty postępów dla uczniów i rodziców",
    subtitle: "Czytelne podsumowanie pracy i gotowość do egzaminów",
    description:
      "Platforma generuje czytelne zestawienia pokazujące, jakie zagadnienia zostały już opanowane, a nad czym warto jeszcze popracować przed egzaminem ósmoklasisty lub maturą. To doskonałe wsparcie podczas rozmów z rodzicami.",
    benefits: [
      "Jasna komunikacja postępów na zebraniach i konsultacjach",
      "Konkretny plan przygotowań przed egzaminami państwowymi",
      "Motywujący podgląd rosnących umiejętności ucznia",
    ],
    accent: "from-blue-600 to-pink-500",
  },
];

export default function DlaSzkolPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Tło gradientowe */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute top-1/2 -right-40 h-[520px] w-[520px] rounded-full bg-pink-600/20 blur-[140px]" />
      </div>

      <Navbar />

      <main>
        {/* HERO PODSTRONY */}
        <section className="pt-16 pb-16 sm:pt-24 sm:pb-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-300 mb-6">
              DoMat dla Edukacji
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-tight">
              Narzędzia dla{" "}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-transparent">
                szkół i nauczycieli
              </span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-300 max-w-3xl mx-auto">
              Wspieramy codzienną pracę nauczycieli matematyki. DoMat pomaga
              szybko zdiagnozować potrzeby uczniów, odciąża z ręcznego
              sprawdzania testów i pozwala skuteczniej przygotować młodzież do
              egzaminów.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/szkola"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-pink-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-pink-500/20 hover:opacity-95 transition"
              >
                Zaloguj się do panelu szkoły →
              </Link>
              <Link
                href="/#kontakt"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-7 py-4 text-base font-semibold text-slate-200 hover:bg-white/10 transition"
              >
                Skontaktuj się z nami
              </Link>
            </div>
          </div>
        </section>

        {/* LISTA NARZĘDZI */}
        <section className="py-12 sm:py-20 border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {SCHOOL_TOOLS.map((tool, index) => (
                <div
                  key={index}
                  className="flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-xl hover:border-pink-500/35 transition"
                >
                  <div>
                    <div
                      className={`inline-block h-1.5 w-16 rounded-full bg-gradient-to-r ${tool.accent} mb-5`}
                    />
                    <h2 className="text-2xl font-extrabold text-white">
                      {tool.title}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-pink-300">
                      {tool.subtitle}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-slate-300">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Jak wykorzystasz to w szkole:
                    </p>
                    <ul className="space-y-2 text-sm text-slate-200">
                      {tool.benefits.map((benefit, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="text-blue-400 font-bold">✓</span>
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* JAK TO WYKORZYSTAĆ W PRAKTYCE (3 KROKI) */}
        <section className="py-16 sm:py-24 border-t border-white/10 bg-slate-950/50">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-white">
                Jak wygląda praca z DoMat w praktyce szkolnej?
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
                <span className="text-xs font-bold text-blue-400">KROK 1</span>
                <h3 className="mt-2 text-lg font-bold text-white">
                  Udostępniasz link klasie
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Uczniowie logują się aliasem i PIN-em na komputerze, tablecie
                  lub smartfonie — w pracowni szkolnej albo w domu.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
                <span className="text-xs font-bold text-pink-400">KROK 2</span>
                <h3 className="mt-2 text-lg font-bold text-white">
                  System sprawdza poziom wiedzy
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Aplikacja automatycznie dopasowuje kolejne pytania i
                  wskazuje, które zagadnienia wymagają powtórki.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
                <span className="text-xs font-bold text-indigo-400">KROK 3</span>
                <h3 className="mt-2 text-lg font-bold text-white">
                  Omawiasz to, co najważniejsze
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Na lekcji skupiasz się na realnych trudnościach uczniów, a
                  aplikacja wspiera ich w samodzielnym utrwalaniu materiału.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/60 p-6">
              <h3 className="text-lg font-bold text-white">
                Co z RODO i danymi uczniów?
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Uczeń dostaje losowy alias i PIN. Nie prosimy o imię, nazwisko
                ani e-mail, a listę, kto ma który alias, prowadzi nauczyciel
                poza DoMat.{" "}
                <Link href="/polityka-prywatnosci#szkoly" className="font-semibold text-pink-300 hover:text-pink-200">
                  Więcej o danych uczniów
                </Link>
              </p>
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/#kontakt"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-pink-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-pink-500/20 hover:opacity-95 transition"
              >
                Skontaktuj się w sprawie wdrożenia w szkole →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
