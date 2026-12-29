"use client";

import React, { useState } from "react";
import { downloadCsv } from "@/lib/school/csv";
import { formatDuration, formatLevel, formatPercent, lastSeen, plural, tasks } from "@/lib/school/format";
import { useNotes } from "@/lib/school/notes";
import type { ClassDashboard, ClassStats, StudentCard, StudentRow } from "@/lib/school/types";
import { StudentModal } from "./StudentModal";
import { Bar, Button, Pill } from "./ui";

const FILTERS: [label: string, matches: (student: StudentRow) => boolean][] = [
  ["Wszyscy", () => true],
  ["0 prób", (student) => student.attempts === 0],
  ["Poniżej 50%", (student) => student.effectiveness !== null && student.effectiveness < 50],
];

/** Tabela „kto, ile, jak”. */
export function StudentsTable({
  data, stats, change, onNewPin,
}: { data: ClassDashboard; stats: ClassStats | null; change: (work: () => Promise<unknown>) => Promise<void>; onNewPin: (card: StudentCard) => void }) {
  const [filter, setFilter] = useState(0);
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const { notes, setNote } = useNotes();
  const wanted = search.trim().toLowerCase();
  const shown = data.students.filter((student) => FILTERS[filter][1](student) && student.alias.toLowerCase().includes(wanted));
  const assigned = data.assignments.length;
  const own = stats?.own;
  const gainedBy = (id: string) => stats?.all.progress && (stats.all.progress.students.find((student) => student.student_id === id)?.gained ?? 0);
  const levelOf = (id: string) => own?.progress?.students.find((student) => student.student_id === id)?.level ?? null;
  const ownTasks = (id: string) => own?.students.find((student) => student.id === id)?.answered ?? 0;

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold text-white">Uczniowie: kto, ile, jak</h2>
        {data.students.length > 0 && (
          <Button
            small look="secondary"
            onClick={() =>
              downloadCsv(`${data.name} wyniki`, [
                ["Alias", "Ukończone", "Zadane", "Próby", "Skuteczność %", "Poziom z własnej nauki (z 10)", "Własne zadania", "Umiejętności opanowane w 30 dni", "Czas (min)", "Ostatnia aktywność"],
                ...shown.map((student) => [
                  student.alias, student.completed, assigned, student.attempts, student.effectiveness ?? "",
                  levelOf(student.id) === null ? "" : formatLevel(levelOf(student.id)!), own ? ownTasks(student.id) : "", gainedBy(student.id) ?? "",
                  Math.round(student.durationSeconds / 60), student.lastActiveAt ? lastSeen(student.lastActiveAt) : "",
                ]),
              ])
            }
          >
            Eksport CSV
          </Button>
        )}
      </div>

      {data.students.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">Klasa jest pusta. Wybierz „Dodaj uczniów” i podaj numery z dziennika.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Filtr uczniów" className="flex flex-wrap gap-2">
              {FILTERS.map(([label, matches], index) => (
                <button
                  key={label} type="button" aria-pressed={filter === index} onClick={() => setFilter(index)}
                  className={`rounded-full border px-4 py-2 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    filter === index ? "border-pink-500/50 bg-pink-500/15 text-pink-200" : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {label} ({data.students.filter(matches).length})
                </button>
              ))}
            </div>
            <input
              type="search" aria-label="Szukaj po aliasie" placeholder="Szukaj aliasu" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-white/15 bg-slate-950/60 px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 sm:ml-auto sm:w-56"
            />
          </div>

          <div className="mt-4 overflow-x-auto rounded-3xl border border-white/10 bg-slate-900/70">
            <table className="w-full min-w-[1120px] text-left text-sm">
              <thead className="border-b border-white/15 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4">Alias</th><th className="p-4">Moja notatka</th><th className="p-4">Ukończone</th>
                  <th className="p-4">Skuteczność</th><th className="p-4">Poziom z własnej nauki</th><th className="p-4">Nowe umiejętności w 30 dni</th><th className="p-4">Czas</th><th className="p-4">Ostatnia aktywność</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((student) => (
                  <tr key={student.id} className={`border-b border-white/5 last:border-0 ${student.isActive ? "" : "opacity-60"}`}>
                    <td className="p-4">
                      <button type="button" onClick={() => setOpened(student.id)} className="font-bold text-white underline decoration-white/30 underline-offset-4 hover:decoration-pink-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">
                        {student.alias}
                        <span className="block text-xs font-normal text-slate-400">Zobacz profil</span>
                      </button>
                      <span className="ml-2 inline-flex gap-1">
                        {!student.isActive && <Pill>Wyłączony</Pill>}
                        {student.isLocked && <Pill tone="warning">Zablokowany PIN</Pill>}
                      </span>
                    </td>
                    <td className="p-4">
                      <input
                        key={notes[student.id] ?? ""} defaultValue={notes[student.id] ?? ""} maxLength={60}
                        aria-label={`Notatka do ${student.alias}, tylko w tej przeglądarce`} placeholder="np. ułamki"
                        onBlur={(e) => e.target.value.trim() !== (notes[student.id] ?? "") && setNote(student.id, e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                        className="w-32 rounded-lg border border-transparent bg-transparent px-2 py-1 text-slate-300 placeholder:text-slate-600 hover:border-white/15 focus:border-white/25 focus:bg-slate-950/60 focus:outline-none"
                      />
                    </td>
                    <td className="p-4 text-slate-200">{student.completed} z {assigned}<span className="block text-xs text-slate-400">{plural(student.attempts, "próba", "próby", "prób")}</span></td>
                    <td className="p-4">
                      <span className="font-bold text-white">{formatPercent(student.effectiveness)}</span>
                      {student.effectiveness !== null && <Bar className="mt-1.5 w-24" value={student.effectiveness} label={`Skuteczność ${student.alias}`} />}
                    </td>
                    <td className="p-4">
                      {!own || !student.isActive ? <span className="text-slate-400">–</span> : (
                        <>
                          {levelOf(student.id) === null
                            ? <span className="text-slate-400">{own.progress ? "za mało zadań" : "–"}</span>
                            : <span className="font-bold text-white">{formatLevel(levelOf(student.id)!)}</span>}
                          <span className="block text-xs text-slate-400">{tasks(ownTasks(student.id))}</span>
                        </>
                      )}
                    </td>
                    <td className="p-4 text-slate-200">
                      {!student.isActive || gainedBy(student.id) == null ? "–" : `+${gainedBy(student.id)}`}
                    </td>
                    <td className="whitespace-nowrap p-4 text-slate-200">{formatDuration(student.durationSeconds)}</td>
                    <td className="p-4 text-slate-300">{lastSeen(student.lastActiveAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className="p-8 text-center text-sm text-slate-400">Nikt nie pasuje do filtra.</p>}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Skuteczność i czas dotyczą zadań od Ciebie. Poziom z własnej nauki je pomija: mówi, ile z 10 typowych zadań z materiału klasy {data.grade} uczeń rozwiązałby teraz bez pomocy, sądząc po tym, co sam ćwiczył w aplikacji. To przypuszczenie algorytmu, a nie ocena. Nowe umiejętności to te opanowane w ostatnich 30 dniach, także na zadaniach od Ciebie. Każdy uczeń dostaje pytania o innej trudności, więc umiejętności lepiej porównać w profilu po kliknięciu aliasu. Alias to klasa i numer z dziennika. Uczniowie są w kolejności z dziennika, a ich imion nie zapisujemy. Notatki przy aliasach zostają tylko w tej przeglądarce: nie wysyłamy ich na serwer i nie ma ich w pliku CSV.
          </p>
        </>
      )}

      {opened && (
        <StudentModal
          id={opened} classId={data.id} grade={data.grade} own={own?.progress?.students.find((student) => student.student_id === opened)} note={notes[opened]} readOnly={data.archivedAt !== null} change={change}
          onClose={() => setOpened(null)}
          onNewPin={(card) => {
            setOpened(null);
            onNewPin(card);
          }}
        />
      )}
    </section>
  );
}
