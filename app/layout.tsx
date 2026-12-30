import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { HolidayParticles, HolidayYear } from "@/components/HolidayTheme";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://do-mat.pl"),
  title: {
    default: "DoMat | Inteligentna Platforma do Nauki i Diagnozy Matematyki",
    template: "%s | DoMat",
  },
  description:
    "DoMat pomaga uczniom zrozumieć matematykę od podstaw, a nauczycielom i szkołom błyskawicznie wykrywać zaległości i dopasowywać materiał do potrzeb każdego ucznia.",
  keywords: [
    "platforma do nauki matematyki",
    "diagnoza luk edukacyjnych matematyka",
    "narzędzia dla nauczycieli matematyki",
    "matura z matematyki",
    "egzamin ósmoklasisty matematyka",
    "DoMat",
    "edukacja matematyczna",
      "aplikacja edukacyjna",
      "Nauka"
  ],
  authors: [{ name: "DoMat" }],
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: "https://do-mat.pl",
    siteName: "DoMat",
    title: "DoMat — Zrozum matematykę bez zgadywania",
    description:
      "Inteligentna platforma edukacyjna, która w kilka minut znajduje prawdziwe przyczyny trudności w matematyce i prowadzi ucznia krok po kroku do sukcesu.",
    images: [
      {
        url: "/domat_baner.png",
        width: 1999,
        height: 475,
        alt: "Baner projektu DoMat",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DoMat | Inteligentna Nauka i Diagnoza Matematyki",
    description:
      "Platforma edukacyjna dla uczniów, nauczycieli i szkół. Precyzyjna diagnoza zaległości i indywidualna ścieżka nauki.",
    images: [
      {
        url: "/domat_baner.png",
        width: 1999,
        height: 475,
        alt: "Baner projektu DoMat",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "DoMat",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      description:
        "Inteligentna platforma do diagnozowania zaległości w matematyce i prowadzenia spersonalizowanej nauki dla uczniów oraz szkół.",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Czym DoMat różni się od zwykłych zbiorów zadań lub aplikacji z quizami?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Zwykłe platformy dają wszystkim uczniom te same zadania po kolei. DoMat analizuje sposób rozwiązywania i sprawdza, skąd dokładnie bierze się błąd — jeśli problem z logarytmami wynika z braków w ułamkach z podstawówki, aplikacja wykryje to i najpierw pomoże nadrobić fundament.",
          },
        },
        {
          "@type": "Question",
          name: "W jaki sposób DoMat wspiera nauczycieli i szkoły?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nauczyciel otrzymuje przejrzysty panel klasy lub grupy, w którym od razu widzi, z jakim tematem radzi sobie każdy uczeń, a gdzie potrzebuje wsparcia. Oszczędza to godziny sprawdzania kartkówek i pozwala lepiej zaplanować lekcje.",
          },
        },
        {
          "@type": "Question",
          name: "Czy materiały są zgodne z wymaganiami egzaminacyjnymi?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Tak, cała mapa zagadnień oraz baza zadań zostały opracowane w pełni zgodnie z podstawą programową oraz wymaganiami do egzaminu ósmoklasisty i matury z matematyki.",
          },
        },
      ],
    },
  ];

  return (
    <html lang="pl" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${jakarta.className} bg-[#0B1120] text-slate-100 antialiased selection:bg-pink-500 selection:text-white`}
      >
        {children}
        <HolidayParticles />
        <HolidayYear />
      </body>
    </html>
  );
}

