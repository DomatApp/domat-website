"use client";

import React, { useState } from "react";
import { Choice } from "@/components/admin/Choice";
import { Button, Card, Loading } from "@/components/school/ui";
import { useApi } from "@/lib/school/api";
import { downloadCsv } from "@/lib/school/csv";
import { formatDay, students } from "@/lib/school/format";
import type { FeatureUse, History, PeriodLength, PeriodStats } from "@/lib/school/types";

/** Od tego poniedziałku serwer zapisuje wszystko, co tu porównujemy. Z wcześniejszym okresem zmiana byłaby pozorna. */
const COMPLETE_SINCE = "2026-12-28";

const LENGTHS: [PeriodLength, string][] = [["Week", "Tydzień do tygodnia"], ["Month", "Miesiąc do miesiąca"]];

const number = (value: number) => value.toLocaleString("pl-PL");
const percent = (part: number, whole: number) => (whole ? Math.round((100 * part) / whole) : null);
const unfinished = (use: FeatureUse) => percent(use.unfinished ?? 0, use.uses);

type Row = { label: string; value: (period: PeriodStats) => number | null; unit?: "%" };

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: "Uczniowie",
    rows: [
      { label: "Rozwiązywali zadania", value: (period) => period.learners },
      { label: "w tym pierwszy raz", value: (period) => period.first },
      { label: "w tym zostali z poprzedniego okresu", value: (period) => period.stayed },
      { label: "w tym wrócili po przerwie", value: (period) => period.back },
      { label: "Nowe konta w aplikacji", value: (period) => period.newAccounts },
      { label: "Otwarcia aplikacji", value: (period) => period.sessions },
    ],
  },
  {
    title: "Ile pracują",
    rows: [
      { label: "Odpowiedzi", value: (period) => period.answered },
      { label: "Dobre odpowiedzi", value: (period) => percent(period.correct, period.answered), unit: "%" },
      { label: "Minuty w aplikacji na jedno otwarcie", value: (period) => (period.sessions && period.minutesInApp !== undefined ? Math.round(period.minutesInApp / period.sessions) : null) },
      { label: "Minuty nad zadaniami na ucznia", value: (period) => (period.learners ? Math.round(period.minutes / period.learners) : null) },
    ],
  },
  {
    title: "Funkcje",
    rows: [
      { label: "Nauka: uczniowie", value: (period) => period.learning.learners },
      { label: "Nauka: otwarte zadania", value: (period) => period.learning.uses },
      { label: "Egzamin: uczniowie", value: (period) => period.exam.learners },
      { label: "Egzamin: rozpoczęte zestawy", value: (period) => period.exam.uses },
      { label: "Prace od nauczyciela: uczniowie", value: (period) => period.assignments.learners },
      { label: "Prace od nauczyciela: rozpoczęte", value: (period) => period.assignments.uses },
      { label: "Tabliczka i rachunki: ćwiczenia", value: (period) => period.drills.uses },
      { label: "Arena: walki", value: (period) => period.battles.uses },
    ],
  },
  {
    title: "Przerwane, bez zakończenia",
    rows: [
      { label: "Zadania w nauce", value: (period) => unfinished(period.learning), unit: "%" },
      { label: "Zestawy egzaminu", value: (period) => unfinished(period.exam), unit: "%" },
      { label: "Prace od nauczyciela", value: (period) => unfinished(period.assignments), unit: "%" },
      { label: "Tabliczka i rachunki", value: (period) => unfinished(period.drills), unit: "%" },
    ],
  },
];

/** Porównanie kolejnych tygodni albo miesięcy, powroty i miejsca, w których uczniowie się zatrzymują. */
export function HistorySection() {
  const [by, setBy] = useState<PeriodLength>("Week");
  const { data, error, reload } = useApi<History>(`admin/stats/history?by=${by}`);
  return (
    <Card className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-white">Porównanie okresów i powroty</h2>
        {data && <Button small look="secondary" onClick={() => exportHistory(data, by)}>Eksport CSV</Button>}
      </div>
      <div className="mt-4"><Choice label="Porównanie" options={LENGTHS} value={by} onChange={setBy} /></div>
      {data ? (
        <>
          <Comparison periods={data.periods} by={by} />
          <Stopped stopped={data.stopped} />
        </>
      ) : (
        <div className="mt-4"><Loading error={error} retry={reload} /></div>
      )}
    </Card>
  );
}

const monthName = (from: string) => new Date(`${from}T12:00:00`).toLocaleDateString("pl-PL", { month: "long", year: "numeric" });
const periodName = (period: PeriodStats, by: PeriodLength) =>
  by === "Month" ? monthName(period.from) : `${formatDay(period.from)} – ${formatDay(period.to)}`;

/** Zmiana względem poprzedniego okresu, gdy oba są pełne. Procenty porównujemy w punktach procentowych. */
function change(row: Row, period: PeriodStats, previous?: PeriodStats) {
  if (!previous || previous.from < COMPLETE_SINCE) return null;
  const now = row.value(period);
  const then = row.value(previous);
  if (now === null || then === null) return null;
  const sign = now > then ? "+" : now < then ? "−" : "";
  if (row.unit) return `${sign}${Math.abs(now - then)} p.p.`;
  return then === 0 ? null : `${sign}${Math.abs(Math.round((100 * (now - then)) / then))}%`;
}

function Comparison({ periods, by }: { periods: PeriodStats[]; by: PeriodLength }) {
  const shown = [...periods].reverse();
  return (
    <>
      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Porównanie okresów">
        <table className="text-right text-sm tabular-nums text-slate-300">
          <thead className="border-b border-white/15 text-xs text-slate-400">
            <tr>
              <th />
              {shown.map((period, index) => (
                <th key={period.from} className="whitespace-nowrap p-2 pl-5 align-top">
                  {periodName(period, by)}
                  {index === 0 && <span className="block font-normal">jeszcze trwa</span>}
                </th>
              ))}
            </tr>
          </thead>
          {GROUPS.map((group) => (
            <tbody key={group.title}>
              <tr><th scope="rowgroup" colSpan={shown.length + 1} className="px-2 pb-2 pt-5 text-left font-bold text-white">{group.title}</th></tr>
              {group.rows.map((row) => (
                <tr key={row.label} className="border-b border-white/5">
                  <th scope="row" className="min-w-36 p-2 text-left font-normal sm:min-w-64">{row.label}</th>
                  {shown.map((period, index) => {
                    const value = row.value(period);
                    const diff = index > 0 && change(row, period, shown[index + 1]);
                    return (
                      <td key={period.from} className="whitespace-nowrap p-2 pl-5 align-top">
                        <span className="font-bold text-white">{value === null ? "–" : `${number(value)}${row.unit ?? ""}`}</span>
                        {diff && <span className="block text-xs text-slate-400">{diff}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        Pod liczbą jest zmiana względem poprzedniego okresu. Wszystkie dane zbieramy od 28 grudnia 2026, dlatego wcześniejszych okresów
        nie porównujemy. Rachunki, Arena i otwarcia aplikacji są zapisywane bez konta ucznia, więc nie liczą się do powrotów.
      </p>
    </>
  );
}

const stoppedAfter = (stopped: History["stopped"]): [string, number][] => [
  ["po 1–5 odpowiedziach", stopped.upTo5],
  ["po 6–20 odpowiedziach", stopped.upTo20],
  ["po więcej niż 20 odpowiedziach", stopped.over20],
];

function Stopped({ stopped }: { stopped: History["stopped"] }) {
  return (
    <section className="mt-8">
      <h3 className="text-sm font-bold text-white">Gdzie uczniowie się zatrzymali</h3>
      <p className="mt-2 text-sm text-slate-300">
        {students(stopped.learners)} z {number(stopped.everyone)} nie rozwiązuje zadań od ponad {stopped.days} dni.
      </p>
      {stopped.learners > 0 && (
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <List title="Kiedy przestali" rows={stoppedAfter(stopped)} />
          <List title="Ostatni dział w nauce" rows={stopped.departments.map((item) => [departmentName(item), item.learners])} />
        </div>
      )}
    </section>
  );
}

const departmentName = (item: { id: string; grade: number | null; name: string | null }) =>
  item.name ? `${item.name}, klasa ${item.grade}` : item.id;

function List({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-400">{title}</h4>
      <dl className="mt-1 max-h-72 divide-y divide-white/5 overflow-auto text-sm">
        {rows.map(([label, count]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-300">{label}</dt>
            <dd className="whitespace-nowrap font-bold tabular-nums text-white">{students(count)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function exportHistory({ periods, stopped }: History, by: PeriodLength) {
  downloadCsv(`DoMat ${by === "Week" ? "tygodnie" : "miesiace"} ${periods.at(-1)?.from}`, [
    ["", ...periods.map((period) => `${period.from} do ${period.to}`)],
    ...GROUPS.flatMap((group) => [
      [group.title],
      ...group.rows.map((row) => [row.unit ? `${row.label} (%)` : row.label, ...periods.map((period) => row.value(period) ?? "")]),
    ]),
    [],
    [`Nie rozwiązują zadań od ponad ${stopped.days} dni`, stopped.learners],
    ...stoppedAfter(stopped),
    ["Ostatni dział w nauce"],
    ...stopped.departments.map((item) => [departmentName(item), item.learners]),
  ]);
}
