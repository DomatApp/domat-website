import Link from "next/link";
import { Shell } from "@/components/school/Shell";

const ENTRANCES = [
  {
    href: "/szkola/uczen", title: "Jestem uczniem", accent: "from-blue-500 to-purple-400",
    text: "Mam kartkę od nauczyciela z kodem klasy, aliasem i PIN-em.",
  },
  {
    href: "/szkola/logowanie", title: "Uczę w szkole", accent: "from-pink-500 to-rose-500",
    text: "Mam już konto nauczyciela i chcę otworzyć swoje klasy.",
  },
  {
    href: "/szkola/aktywacja", title: "Mam kod aktywacyjny", accent: "from-indigo-500 to-purple-500",
    text: "Zakładam konto nauczyciela jednorazowym kodem.",
  },
];

export default function SchoolEntryPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-4xl py-6 text-center sm:py-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          DoMat{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-transparent">w szkole</span>
        </h1>
        <p className="mt-4 text-lg text-slate-300">Wybierz, jak chcesz wejść.</p>
        <div className="mt-10 grid gap-6 text-left md:grid-cols-3">
          {ENTRANCES.map((entrance) => (
            <Link
              key={entrance.href}
              href={entrance.href}
              className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-xl transition hover:border-pink-500/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <span className={`mb-5 inline-block h-1.5 w-16 rounded-full bg-gradient-to-r ${entrance.accent}`} />
              <h2 className="text-xl font-extrabold text-white">{entrance.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{entrance.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
