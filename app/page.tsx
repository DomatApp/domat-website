"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DoMatLogo } from "@/components/DoMatLogo";

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  photoUrl?: string; // Wstaw ścieżkę np. "/team/jan.jpg"
  initials: string;
}

interface PartnerItem {
  name: string;
  description: string;
  logoUrl?: string; // Wstaw ścieżkę np. "/partners/partner1.png"
}

const TEAM: TeamMember[] = [
  {
    name: "Szymon Tokarski",
    role: "Lider  & Programista",
    bio: "Odpowiada za wizję rozwoju platformy, współpracę ze szkołami i partnerami ",
    photoUrl: "/team/tokarski.jpeg", // Podmień na np. "/team/jan-kowalski.jpg"
    initials: "ST",
  },
  {
    name: "Stanisław Zawierucha",
    role: "Współzałożyciel & Marketingowiec",
    bio: "Promuje aplikację w social mediach i wśród uczniów oraz odpowiada za kontakt z mediami",
    photoUrl: "", // Podmień na np. "/team/anna-nowak.jpg"
    initials: "SZ",
  },
  {
    name: "Szymon Lipiarz",
    role: "Współzałożyciel & Programista",
    bio: "Dba o działanie aplikacji, przekuwa pomysł w realnie działające funkcje",
    photoUrl: "", // Podmień na np. "/team/piotr-wisniewski.jpg"
    initials: "SL",
  },

  {
    name: "Michał Bobrek",
    role: "Współzałozyciel  & Projektant",
    bio: "Dba o wygląd aplikacji i marki Domat",
    photoUrl: "/team/bobrek.jpeg", // Podmień na np. "/team/piotr-wisniewski.jpg"
    initials: "MB",
  },
  {
    name: "",
    role: "Zespół domat",
    bio: "",
    photoUrl: "/domat.png", // Podmień na np. "/team/piotr-wisniewski.jpg"
    initials: "",
  },
  {
    name: "Kacper Misaczek",
    role: "Współzałożyciel & Marketingowiec",
    bio: "Promuje aplikację w social mediach i wśród uczniów.",
    photoUrl: "/team/misaczek.jpeg", // Podmień na np. "/team/piotr-wisniewski.jpg"
    initials: "KM",
  },
];

const PARTNERS: PartnerItem[] = [
  {
    name: "Liceum Ogólnokształcące im. Jana Pawła 2 w Złotoryi",
    description:
      "Wsparcie merytoryczne, konsultacje dydaktyczne oraz współtworzenie standardów nowoczesnej edukacji matematycznej.",
    logoUrl: "", // Podmień na np. "/partners/partner-edu.png"
  },
  {
    name: "Zwolnieni z teorii",
    description:
      "Nasz projekt jest realizowany w ramach olimpiady Zwolnieni z teorii.",
    logoUrl: "", // Podmień na np. "/partners/partner-tech.png"
  },
  {
    name: "Fundacja Averis",
    description:
        "Patron Honorowy",
    logoUrl: "", // Podmień na np. "/partners/partner-tech.png"
  },

];

const FAQS = [
  {
    q: "Czym DoMat różni się od zwykłych zbiorów zadań lub aplikacji z quizami?",
    a: "Zwykłe platformy dają wszystkim uczniom te same zadania po kolei. DoMat analizuje sposób rozwiązywania i sprawdza, skąd dokładnie bierze się błąd — jeśli problem z logarytmami wynika z braków w ułamkach z wcześniejszych lat, aplikacja to wykryje i najpierw pomoże nadrobić fundament.",
  },
  {
    q: "W jaki sposób DoMat wspiera nauczycieli i szkoły?",
    a: "Nauczyciel otrzymuje przejrzysty panel klasy lub grupy, w którym od razu widzi, z jakim tematem radzi sobie każdy uczeń, a gdzie potrzebuje wsparcia. Oszczędza to godziny sprawdzania kartkówek i pozwala lepiej zaplanować lekcje.",
  },
  {
    q: "Czy materiały są zgodne z wymaganiami egzaminacyjnymi?",
    a: "Tak. Cała mapa zagadnień oraz baza zadań zostały opracowane w pełni zgodnie z podstawą programową oraz wymaganiami do egzaminu ósmoklasisty i matury z matematyki.",
  },
  {
    q: "Czy z aplikacji mogą korzystać także uczniowie samodzielnie w domu?",
    a: "Oczywiście. Uczeń może założyć konto, rozwiązać krótką diagnozę startową i uczyć się we własnym tempie z pomocą inteligentnych podpowiedzi krok po kroku.",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Tło z niebiesko-różowymi gradientami */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute top-1/3 -right-40 h-[520px] w-[520px] rounded-full bg-pink-600/20 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-indigo-600/15 blur-[130px]" />
      </div>

      <Navbar />

      <main>
        {/* 1. HERO SECTION */}
        <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-gradient-to-r from-blue-500/10 to-pink-500/10 px-4 py-1.5 text-xs font-semibold text-pink-300 mb-6">
                  <span className="h-2 w-2 rounded-full bg-pink-400 animate-pulse" />
                  Inteligentna platforma do nauki i diagnozy matematyki
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.12]">
                  Matematyka dopasowana{" "}
                  <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-transparent">
                    do każdego ucznia
                  </span>
                </h1>

                <p className="mt-6 text-lg leading-relaxed text-slate-300 max-w-2xl mx-auto lg:mx-0">
                  DoMat to aplikacja, która w kilkanaście minut odkrywa, czego
                  uczeń naprawdę nie rozumie, cofa się do brakujących podstaw i
                  prowadzi go krok po kroku przez zadania. Nauczycielom daje
                  pełny obraz postępów całej klasy bez żmudnego sprawdzania
                  testów.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center lg:justify-start gap-4">
                  <Link
                    href="/test"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-pink-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-blue-600/20 hover:scale-[1.02] transition"
                  >
                    Sprawdź swoje braki w 10 zadaniach
                    <span>→</span>
                  </Link>
                  <Link
                    href="https://app.do-mat.pl"
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-7 py-4 text-base font-semibold text-slate-200 hover:bg-white/10 transition"
                  >
                    Przejdź do wersji beta aplikacji
                  </Link>
                  <Link
                    href="/dla-szkol"
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-7 py-4 text-base font-semibold text-slate-200 hover:bg-white/10 transition"
                  >
                    Zobacz narzędzia dla szkół
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-400">
                  <span>✓ Zgodne z podstawą programową</span>
                  <span>✓ Dla uczniów, nauczycieli i szkół</span>
                  <span>✓ Przejrzyste raporty postępów</span>
                </div>
              </div>

              {/* Karta podglądu korzyści */}
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <DoMatLogo variant="icon" className="h-9 w-9" />
                      <div>
                        <p className="text-sm font-bold text-white">
                          Indywidualna Ścieżka Ucznia
                        </p>
                        <p className="text-xs text-slate-400">
                          Diagnoza i wsparcie krok po kroku
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
                      Podgląd
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="rounded-2xl border border-pink-500/30 bg-pink-500/10 p-4">
                      <p className="text-xs font-semibold text-pink-300">
                        CO ZAUWAŻA APLIKACJA?
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        „Trudność z równaniami wynika z zaległości w działaniach na
                        ułamkach”
                      </p>
                      <p className="mt-1.5 text-xs text-slate-300">
                        Zamiast frustracji przy trudnych zadaniach, uczeń dostaje
                        krótką powtórkę podstaw i od razu wraca na właściwy tor.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Opanowanie działu</span>
                        <span className="font-bold text-blue-400">84%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-blue-500 to-pink-500" />
                      </div>
                    </div>

                    <div className="pt-2">
                      <Link
                        href="https://app.do-mat.pl/"
                        className="block w-full rounded-xl bg-white/10 py-2.5 text-center text-xs font-bold text-white hover:bg-white/15 transition"
                      >
                        Zaloguj się do panelu →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. OPIS PROJEKTU (PRZYSTĘPNY JĘZYK DLA NAUCZYCIELI, PARTNERÓW I UCZNIÓW) */}
        <section id="o-projekcie" className="py-20 sm:py-28 border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-pink-400">
                O projekcie DoMat
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                Dlaczego tradycyjna nauka matematyki często nie działa — i jak to
                zmieniamy?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Matematyka jest jak budowanie domu: jeśli w fundamencie z
                poprzednich lat brakuje jednej cegły, kolejne piętra zaczynają
                się chwiać. DoMat powstał po to, aby szybko odnaleźć te brakujące
                elementy, uzupełnić je i dać każdemu uczniowi realne poczucie,
                że potrafi zrozumieć ten przedmiot.
              </p>
            </div>

            {/* Co daje i czym się wyróżnia */}
            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-blue-950/30 to-slate-900/60 p-8">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/20 text-xl font-extrabold text-blue-400">
                  1
                </div>
                <h3 className="text-xl font-bold text-white">
                  Znajduje źródło problemu, a nie tylko błąd
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Zwykłe testy mówią tylko „źle” lub „dobrze”. DoMat łączy tematy
                  ze sobą jak mapę — widzi, że błąd w zadaniu licealnym wynika
                  np. z wcześniejszych braków, i proponuje dokładnie takie
                  ćwiczenia, które naprawiają przyczynę.
                </p>
              </div>

              <div className="rounded-3xl border border-pink-500/30 bg-gradient-to-b from-pink-950/25 to-slate-900/60 p-8 shadow-lg shadow-pink-500/5">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-500/20 text-xl font-extrabold text-pink-400">
                  2
                </div>
                <h3 className="text-xl font-bold text-white">
                  Tłumaczy jak cierpliwy mentor
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Uczeń nigdy nie zostaje sam z trudnym zadaniem. Aplikacja
                  podpowiada kolejny krok prostym, zrozumiałym językiem — nie
                  podaje gotowca do przepisania, lecz naprowadza na właściwy tok
                  myślenia.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-indigo-950/30 to-slate-900/60 p-8">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-xl font-extrabold text-indigo-400">
                  3
                </div>
                <h3 className="text-xl font-bold text-white">
                  Oszczędza czas nauczycieli i szkół
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Nauczyciel nie musi ręcznie analizować dziesiątek prac, aby
                  wiedzieć, z czym klasa ma problem. System automatycznie zbiera
                  wyniki, wskazuje najtrudniejsze zagadnienia i wspiera
                  indywidualne podejście do ucznia.
                </p>
              </div>
            </div>

            {/* Banner kierujący na podstronę Narzędzia dla szkół */}
            <div className="mt-14 rounded-3xl border border-white/15 bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-pink-900/40 p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-extrabold text-white">
                  Jesteś nauczycielem, dyrektorem szkoły lub prowadzisz zajęcia?
                </h3>
                <p className="mt-2 text-sm text-slate-300 max-w-2xl">
                  Przygotowaliśmy zestaw dedykowanych narzędzi, które pomagają
                  diagnozować klasy, udostępniają interaktywne zadania oraz monitorojuą postępy
                  uczniów w jednym miejscu.
                </p>
              </div>
              <Link
                href="/dla-szkol"
                className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-slate-100 transition"
              >
                Poznaj narzędzia dla szkół →
              </Link>
            </div>
          </div>
        </section>

        {/* 3. ZESPÓŁ (WIZYTÓWKI ZE ZDJĘCIEM, IMIENIEM, NAZWISKIEM, ROLĄ I OPISEM) */}
        <section className="border-t border-white/10 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Image
              src="/domat_baner.png"
              alt="Baner projektu DoMat"
              width={1999}
              height={475}
              className="h-auto w-full rounded-3xl border border-white/10 shadow-2xl"
              priority
            />
          </div>
        </section>

        <section
          id="zespol"
          className="border-t border-white/10 bg-slate-950/50 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                Ludzie za projektem
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                Zespół{" "}
                <span className="bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">
                  DoMat
                </span>
              </h2>
              <p className="mt-4 text-slate-300">
                Tworzymy narzędzie, którego sami potrzebowaliśmy w szkole — łącząc
                wiedzę matematyczną, pasję do nauczania i nowoczesną technologię.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              {TEAM.map((member, index) => (
                <article
                  key={index}
                  className="flex flex-col items-center text-center rounded-3xl border border-white/10 bg-slate-900/75 p-8 shadow-xl hover:border-pink-500/40 transition"
                >
                  {/* Miejsce na zdjęcie członka zespołu */}
                  <div className="relative h-28 w-28 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-pink-500 shadow-lg">
                    {member.photoUrl ? (
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        className="h-full w-full rounded-full object-cover bg-slate-800"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-900 text-2xl font-extrabold text-white">
                        {member.initials}
                      </div>
                    )}
                  </div>

                  {/* Imię i nazwisko */}
                  <h3 className="mt-5 text-xl font-extrabold text-white">
                    {member.name}
                  </h3>

                  {/* Rola w zespole */}
                  <p className="mt-1 text-sm font-semibold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">
                    {member.role}
                  </p>

                  {/* Krótki opis */}
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {member.bio}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. PARTNERZY (NIŻEJ NA STRONIE, Z MIEJSCEM NA LOGO, NAZWĘ I OPIS) */}
        <section
          id="partnerzy"
          className="border-t border-white/10 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-pink-400">
                Współpraca i zaufanie
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                Nasi Partnerzy
              </h2>
              <p className="mt-4 text-slate-300">
                Rozwijamy DoMat we współpracy z instytucjami edukacyjnymi,
                ekspertami oraz partnerami wspierającymi nowoczesną edukację.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              {PARTNERS.map((partner, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center text-center rounded-3xl border border-white/10 bg-slate-900/60 p-8 hover:border-blue-500/40 transition"
                >
                  {/* Miejsce na logo partnera */}
                  <div className="flex h-24 w-full max-w-[220px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] px-4">
                    {partner.logoUrl ? (
                      <img
                        src={partner.logoUrl}
                        alt={`Logo ${partner.name}`}
                        className="max-h-16 w-auto object-contain"
                      />
                    ) : (
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Logo Partnera
                      </span>
                    )}
                  </div>

                  {/* Nazwa partnera pod logiem */}
                  <h3 className="mt-6 text-lg font-extrabold text-white">
                    {partner.name}
                  </h3>

                  {/* Krótki opis */}
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {partner.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FAQ */}
        <section
          id="faq"
          className="border-t border-white/10 bg-slate-950/40 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                Często zadawane pytania (FAQ)
              </h2>
              <p className="mt-3 text-slate-300">
                Najważniejsze informacje dla uczniów, nauczycieli oraz partnerów.
              </p>
            </div>

            <div className="space-y-4">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-slate-900/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between px-6 py-5 text-left font-bold text-white hover:bg-white/[0.02] transition"
                    >
                      <span>{item.q}</span>
                      <span className="ml-4 text-xl text-pink-400">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-slate-300">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. KONTAKT (SAME DANE KONTAKTOWE BEZ FORMULARZA) */}
        <section
          id="kontakt"
          className="border-t border-white/10 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-blue-950/40 via-slate-900 to-pink-950/30 p-8 sm:p-12 text-center shadow-2xl">
              <h2 className="text-3xl font-extrabold text-white">Kontakt</h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
                Masz pytania dotyczące działania platformy, współpracy ze szkołą
                lub partnerstwa? Skontaktuj się z nami bezpośrednio.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 text-left">
                <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                    E-mail
                  </p>
                  <a
                    href="mailto:kontakt@zespol.do-mat.pl"
                    className="mt-2 block text-base font-bold text-white hover:text-pink-400 transition"
                  >
                    kontakt@zespol.do-mat.pl
                  </a>
                  <p className="mt-1 text-xs text-slate-400">
                    Odpowiadamy zazwyczaj w ciągu 24h
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-pink-400">
                    Telefon
                  </p>
                  <a
                    href="tel:+48791139315"
                    className="mt-2 block text-base font-bold text-white hover:text-blue-400 transition"
                  >
                    +48 791 139 315
                  </a>
                  <p className="mt-1 text-xs text-slate-400">
                    Poniedziałek – Piątek, 9:00 – 17:00
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    Dokumenty
                  </p>
                  <div className="mt-2 flex flex-col gap-2 text-sm font-bold text-white">
                    <Link href="/polityka-prywatnosci" className="hover:text-pink-400 transition">
                      Polityka prywatności i cookies
                    </Link>
                    <Link href="/regulamin" className="hover:text-pink-400 transition">
                      Regulamin usług
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

