"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { DayColumns } from "@/components/admin/DayColumns";
import { GradeBars } from "@/components/admin/GradeBars";
import { HistorySection } from "@/components/admin/HistorySection";
import { UsageSection } from "@/components/admin/UsageSection";
import { buttonClass } from "@/components/school/buttonClass";
import { Button, Card, Loading, Notice } from "@/components/school/ui";
import { useApi } from "@/lib/school/api";
import { downloadCsv } from "@/lib/school/csv";
import { formatDay, formatTime, plural, students } from "@/lib/school/format";
import type { AdminStats, Growth, InteractionSummary, Usage, UsageRange } from "@/lib/school/types";

const BLUE = "#338ced";
const ORANGE = "#e76624";
const REFRESH_MS = 60_000;

const number = (value: number) => value.toLocaleString("pl-PL");

export default function AdminHomePage() {
  const { data, error, reload } = useApi<AdminStats>("admin/stats");
  const growth = useApi<Growth>("admin/stats/growth");
  const [range, setRange] = useState<UsageRange>("Week");
  const usage = useApi<Usage>(`admin/stats/usage?range=${range}`);
  const reloadUsage = usage.reload;

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      void reload();
      void reloadUsage();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload, reloadUsage]);

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold text-white">Statystyki</h1>
      {!data ? (
        <div className="mt-8"><Loading error={error} retry={reload} /></div>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-300">Stan z {formatTime(data.at)}. Liczby odświeżają się same co minutę.</p>
          {error && <Notice tone="warning" className="mt-4">Nie udało się odświeżyć: {error}</Notice>}
          <Stats data={data} growth={growth} usage={<UsageSection range={range} onRange={setRange} usage={usage} />} />
        </>
      )}
    </AdminShell>
  );
}

function Tile({ label, value, children }: { label: string; value: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className="text-sm font-semibold text-slate-300">{label}</h2>
      <p className="mt-2 text-4xl font-extrabold text-white">{value}</p>
      <div className="mt-3 space-y-1 text-xs leading-relaxed text-slate-400">{children}</div>
    </Card>
  );
}

function Stats({ data, growth, usage }: { data: AdminStats; growth: ReturnType<typeof useApi<Growth>>; usage: React.ReactNode }) {
  const { learners, active, days, schools, sessions, schoolSessions } = data;
  const dates = days.map((day) => day.date);
  const answered = days.reduce((sum, day) => sum + day.answered, 0);
  const correct = days.reduce((sum, day) => sum + day.correct, 0);

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Tile label="Uczniowie w aplikacji" value={number(learners.total)}>
          <p>{number(learners.verified)} z potwierdzonym e-mailem</p>
          <p>Nowi: {number(learners.newIn7Days)} w 7 dni, {number(learners.newIn30Days)} w 30 dni</p>
        </Tile>
        <Tile label="Aktywni teraz" value={number(active.now)}>
          <p>Korzystali z aplikacji w ostatnich {active.nowMinutes} minutach</p>
        </Tile>
        <Tile label="Rozwiązywali dziś zadania" value={number(active.today)}>
          <p>{number(active.in7Days)} w 7 dni, {number(active.in30Days)} w 30 dni</p>
        </Tile>
        <Tile label="Otwarcia aplikacji dziś" value={sessions ? number(sessions.today) : "–"}>
          {sessions ? (
            <>
              <p>{number(sessions.in7Days)} w 7 dni, {number(sessions.in30Days)} w 30 dni</p>
              <p>Wejście po co najmniej {data.sessionBreakMinutes} minutach przerwy.</p>
            </>
          ) : (
            <p>Serwer jeszcze ich nie liczy.</p>
          )}
        </Tile>
        <Tile label="Podnieśli poziom" value={growth.data ? number(growth.data.improvedEver) : "–"}>
          {growth.data ? (
            <>
              <p>
                Z {number(growth.data.answered)}, którzy rozwiązywali zadania. W {growth.data.days} dni: {number(growth.data.improved)}
              </p>
              <p>Uczeń podnosi poziom, gdy opanuje umiejętność, w której wcześniej się mylił.</p>
            </>
          ) : growth.error ? (
            <>
              <p>{growth.error}</p>
              <Button small look="secondary" onClick={growth.reload}>Spróbuj ponownie</Button>
            </>
          ) : (
            <p role="status">Liczę…</p>
          )}
        </Tile>
      </div>

      {usage}

      <HistorySection />

      <Card className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white">Ostatnie 30 dni</h2>
          <Button
            small look="secondary"
            onClick={() =>
              downloadCsv(`DoMat dni ${dates[0]} ${dates.at(-1)}`, [
                ["Dzień", "Aktywni", "Odpowiedzi", "Dobre", "Nowe konta"],
                ...days.map((day) => [day.date, day.active, day.answered, day.correct, day.newLearners]),
              ])
            }
          >
            Eksport CSV
          </Button>
        </div>
        <p className="mt-1 text-sm text-slate-300">
          {answered === 0
            ? "Nikt jeszcze nie rozwiązał zadania."
            : `${plural(answered, "odpowiedź", "odpowiedzi", "odpowiedzi")}, z tego ${Math.round((100 * correct) / answered)}% dobrych.`}
        </p>
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <DayColumns title="Aktywni uczniowie" dates={dates} series={[{ label: "uczniów", color: BLUE, values: days.map((day) => day.active) }]} />
          <DayColumns
            title="Odpowiedzi"
            dates={dates}
            series={[
              { label: "dobre", color: BLUE, values: days.map((day) => day.correct) },
              { label: "z błędem", color: ORANGE, values: days.map((day) => day.answered - day.correct) },
            ]}
          />
          <DayColumns title="Nowe konta" dates={dates} series={[{ label: "nowych", color: BLUE, values: days.map((day) => day.newLearners) }]} />
        </div>
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-semibold text-pink-300 hover:text-pink-200">Pokaż liczby w tabeli</summary>
          <div className="mt-4 max-h-96 overflow-auto">
            <table className="w-full min-w-[480px] text-right text-sm tabular-nums text-slate-300">
              <thead className="border-b border-white/15 text-xs text-slate-400">
                <tr>
                  <th className="p-2 text-left">Dzień</th><th className="p-2">Aktywni</th><th className="p-2">Odpowiedzi</th>
                  <th className="p-2">Dobre</th><th className="p-2">Nowe konta</th>
                </tr>
              </thead>
              <tbody>
                {[...days].reverse().map((day) => (
                  <tr key={day.date} className="border-b border-white/5">
                    <th scope="row" className="p-2 text-left font-normal">{formatDay(day.date)}</th>
                    <td className="p-2">{number(day.active)}</td><td className="p-2">{number(day.answered)}</td>
                    <td className="p-2">{number(day.correct)}</td><td className="p-2">{number(day.newLearners)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="text-lg font-extrabold text-white">Uczniowie według klas</h2>
          <GradeBars grades={learners.grades} />
          {learners.grades.length === 0 && <p className="text-sm text-slate-400">Nie ma jeszcze żadnego ucznia.</p>}
        </Card>

        <Card className="flex flex-col">
          <h2 className="text-lg font-extrabold text-white">Szkoły</h2>
          <dl className="mt-4 divide-y divide-white/5 text-sm">
            <Row label="Szkoły" value={schools.schools} />
            <Row label="Nauczyciele" value={schools.teachers} />
            <Row label="Klasy" value={schools.classes} />
            <Row label="Uczniowie w klasach" value={schools.students} />
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Aktywni: {students(schools.activeNow)} teraz, {schools.activeToday !== undefined && `${number(schools.activeToday)} dziś, `}
            {number(schools.activeIn7Days)} w 7 dni{schools.activeIn30Days !== undefined && `, ${number(schools.activeIn30Days)} w 30 dni`}.
            {schoolSessions && ` Otwarcia aplikacji: ${number(schoolSessions.today)} dziś, ${number(schoolSessions.in7Days)} w 7 dni, ${number(schoolSessions.in30Days)} w 30 dni.`}
            {" "}To konta od nauczycieli, nie są wliczone w liczby powyżej.
          </p>
          <Link href="/admin/schools" className={`mt-5 self-start ${buttonClass("secondary", true)}`}>Zarządzaj szkołami</Link>
        </Card>

        <Card>
          <h2 className="text-lg font-extrabold text-white">Interakcje dla olimpiady</h2>
          <Interactions week={data.interactionsThisWeek} lastWeek={data.interactionsLastWeek} total={data.interactionsTotal} />
        </Card>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between py-2">
      <dt className="text-slate-300">{label}</dt>
      <dd className="font-bold tabular-nums text-white">{number(value)}</dd>
    </div>
  );
}

function Interactions({ week, lastWeek, total }: { week: InteractionSummary; lastWeek?: InteractionSummary; total: InteractionSummary }) {
  const columns: [string, InteractionSummary][] = [
    ["Ten tydzień", week], ...(lastWeek ? [["Poprzedni", lastWeek] satisfies [string, InteractionSummary]] : []), ["Razem", total],
  ];
  const rows: [string, keyof InteractionSummary][] = [
    ...(total.activeLearners === undefined ? [] : [
      ["Aktywni uczniowie", "activeLearners"], ["W tym z odpowiedzią", "answeringLearners"],
    ] satisfies [string, keyof InteractionSummary][]),
    ["Otwarte zadania", "tasksOpened"],
    ["Wysłane odpowiedzi", "answersSubmitted"],
    ["Ukończone zadania", "tasksCompleted"],
  ];
  return (
    <>
      <table className="mt-4 w-full text-right text-sm tabular-nums text-slate-300">
        <thead className="text-xs text-slate-400">
          <tr><th />{columns.map(([title]) => <th key={title} scope="col" className="pb-2 pl-2 font-semibold">{title}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map(([label, key]) => (
            <tr key={key}>
              <th scope="row" className="py-2 text-left font-normal">{label}</th>
              {columns.map(([title, summary]) => <td key={title} className="py-2">{number(summary[key] as number)}</td>)}
            </tr>
          ))}
          <tr className="font-bold text-white">
            <th scope="row" className="py-2 text-left">Suma interakcji</th>
            {columns.map(([title, summary]) => <td key={title} className="py-2">{number(summary.total)}</td>)}
          </tr>
        </tbody>
      </table>
      {total.activeLearners !== undefined && (
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          Aktywny uczeń był zalogowany w tym czasie. Każde konto liczy się raz, razem z kontami od nauczycieli.
          Odpowiedzi są zapisywane od 24.12.2026, więc wcześniejszych nie widać.
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        Osobno, poza sumą: tabliczka i rachunki, {plural(total.drillAnswers, "odpowiedź", "odpowiedzi", "odpowiedzi")} od początku.
      </p>
    </>
  );
}
