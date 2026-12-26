import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type LegalSection = { id?: string; title: string; body: React.ReactNode };

export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute top-1/3 -right-40 h-[520px] w-[520px] rounded-full bg-pink-600/20 blur-[140px]" />
      </div>
      <Navbar />
      <main>
        <section className="pt-16 pb-10 sm:pt-24 sm:pb-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="inline-flex rounded-full border border-pink-500/30 bg-pink-500/10 px-4 py-1.5 text-xs font-semibold text-pink-300">
              {eyebrow}
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-transparent">
                {title}
              </span>
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-300">{intro}</p>
            <p className="mt-4 text-xs text-slate-500">Ostatnia aktualizacja: {updated}</p>
          </div>
        </section>
        <section className="border-t border-white/10 py-10 sm:py-14">
          <div className="mx-auto max-w-4xl space-y-5 px-4 sm:px-6 lg:px-8">
            {sections.map((section) => (
              <article key={section.title} id={section.id} className="scroll-mt-24 rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-xl sm:p-8">
                <h2 className="text-xl font-extrabold text-white">{section.title}</h2>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">{section.body}</div>
              </article>
            ))}
            <div className="flex flex-wrap gap-4 pt-3 text-sm font-semibold">
              <Link href="/polityka-prywatnosci" className="text-blue-300 hover:text-white">Polityka prywatności i cookies</Link>
              <Link href="/regulamin" className="text-pink-300 hover:text-white">Regulamin usług</Link>
              <Link href="/#kontakt" className="text-slate-300 hover:text-white">Kontakt</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
