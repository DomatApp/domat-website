"use client";

import React from "react";
import { GradeBars } from "@/components/admin/GradeBars";
import { Card, Loading, Notice } from "@/components/school/ui";
import type { useApi } from "@/lib/school/api";
import { plural, students } from "@/lib/school/format";
import type { PeopleCount, Usage, UsageRange } from "@/lib/school/types";

const RANGES: [UsageRange, string][] = [
  ["HalfHour", "30 minut"],
  ["Day", "Dzień"],
  ["Week", "Tydzień"],
  ["Month", "Miesiąc"],
  ["Quarter", "3 miesiące"],
  ["HalfYear", "6 miesięcy"],
];

const number = (value: number) => value.toLocaleString("pl-PL");

/** Kto i gdzie korzystał z aplikacji w wybranym okresie, liczonym wstecz od teraz. */
export function UsageSection({ range, onRange, usage }: {
  range: UsageRange;
  onRange: (range: UsageRange) => void;
  usage: ReturnType<typeof useApi<Usage>>;
}) {
  const { data, error, reload } = usage;
  return (
    <Card className="mt-4">
      <h2 className="text-lg font-extrabold text-white">Kto i gdzie korzysta z aplikacji</h2>
      <div role="group" aria-label="Okres" className="mt-4 flex flex-wrap gap-2">
        {RANGES.map(([value, label]) => (
          <button
            key={value} type="button" aria-pressed={range === value} onClick={() => onRange(value)}
            className={`rounded-full border px-4 py-2 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
              range === value ? "border-pink-500/50 bg-pink-500/15 text-pink-200" : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {data ? (
        <>
          {error && <Notice tone="warning" className="mt-4">Nie udało się odświeżyć: {error}</Notice>}
          <Numbers data={data} />
        </>
      ) : (
        <div className="mt-4"><Loading error={error} retry={reload} /></div>
      )}
    </Card>
  );
}

function People({ label, count, children }: { label: string; count: PeopleCount; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300">{label}</h3>
      <p className="mt-1 text-4xl font-extrabold text-white">{number(count.app + count.school)}</p>
      <p className="mt-2 text-xs text-slate-300">{number(count.app)} z aplikacji, {number(count.school)} ze szkół</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{children}</p>
    </div>
  );
}

function Numbers({ data }: { data: Usage }) {
  const places = [
    ["Nauka", students(data.learning.app + data.learning.school)],
    ["Egzamin ósmoklasisty", students(data.exam.app + data.exam.school)],
    ["Zadania od nauczyciela", students(data.assignments)],
    ["Tabliczka i rachunki", plural(data.drills, "ćwiczenie", "ćwiczenia", "ćwiczeń")],
  ];
  return (
    <>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <People label="Zalogowali się" count={data.loggedIn}>Według daty ostatniego logowania na koncie.</People>
        <People label="Korzystali z aplikacji" count={data.used}>
          Także ci, których aplikacja pamięta i nie muszą się logować.
        </People>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h3 className="text-sm font-bold text-white">Miejsca w aplikacji</h3>
          <dl className="mt-3 divide-y divide-white/5 text-sm">
            {places.map(([label, count]) => (
              <div key={label} className="flex justify-between gap-4 py-2">
                <dt className="text-slate-300">{label}</dt>
                <dd className="font-bold tabular-nums text-white">{count}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Ćwiczenia z rachunków zapisujemy bez konta ucznia, więc widać ich liczbę, a nie liczbę osób. Areny tu nie ma, bo walki nie są
            zapisywane z datą.
          </p>
        </section>
        <section>
          <h3 className="text-sm font-bold text-white">Klasy tych, którzy korzystali</h3>
          {data.grades.length ? <GradeBars grades={data.grades} /> : <p className="mt-3 text-sm text-slate-400">Nikt nie korzystał w tym okresie.</p>}
        </section>
      </div>

      <section className="mt-8">
        <h3 className="text-sm font-bold text-white">Działy w nauce</h3>
        {data.departments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">Nikt nie rozwiązał zadania w tym okresie.</p>
        ) : (
          <div className="mt-3 max-h-96 overflow-auto" tabIndex={0} role="region" aria-label="Działy w nauce">
            <table className="w-full min-w-[480px] text-right text-sm tabular-nums text-slate-300">
              <thead className="border-b border-white/15 text-xs text-slate-400">
                <tr>
                  <th className="p-2 text-left">Dział</th><th className="p-2">Klasa</th><th className="p-2">Uczniowie</th>
                  <th className="p-2">Odpowiedzi</th><th className="p-2">Dobre</th>
                </tr>
              </thead>
              <tbody>
                {data.departments.map((item) => (
                  <tr key={item.id} className="border-b border-white/5">
                    <th scope="row" className="p-2 text-left font-normal">{item.name ?? item.id}</th>
                    <td className="p-2">{item.grade ?? "–"}</td><td className="p-2">{number(item.learners)}</td>
                    <td className="p-2">{number(item.answered)}</td><td className="p-2">{Math.round((100 * item.correct) / item.answered)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
