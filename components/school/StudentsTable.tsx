"use client";

import React, { useState } from "react";
import { api, messageOf, useApi } from "@/lib/school/api";
import { downloadCsv } from "@/lib/school/csv";
import { formatDateTime, formatDuration, formatPercent, plural } from "@/lib/school/format";
import { forgetNotes, useNotes } from "@/lib/school/notes";
import type { ClassDashboard, GradeProgress, StudentCard, StudentDetails, StudentRow } from "@/lib/school/types";
import { TaskReviewList } from "./TaskReviewList";
import { Bar, Button, Confirm, Loading, Modal, Notice, Pill } from "./ui";

const FILTERS: [label: string, matches: (student: StudentRow) => boolean][] = [
  ["Wszyscy", () => true],
  ["0 prób", (student) => student.attempts === 0],
  ["Poniżej 50%", (student) => student.effectiveness !== null && student.effectiveness < 50],
];

const lastSeen = (student: StudentRow) => (student.lastActiveAt ? formatDateTime(student.lastActiveAt) : "jeszcze nie");

/** Tabela „kto, ile, jak”. */
export function StudentsTable({
  data, change, onNewPin,
}: { data: ClassDashboard; change: (work: () => Promise<unknown>) => Promise<void>; onNewPin: (card: StudentCard) => void }) {
  const [filter, setFilter] = useState(0);
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const { notes, setNote } = useNotes();
  const wanted = search.trim().toLowerCase();
  const shown = data.students.filter((student) => FILTERS[filter][1](student) && student.alias.toLowerCase().includes(wanted));
  const assigned = data.assignments.length;

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold text-white">Uczniowie: kto, ile, jak</h2>
        {data.students.length > 0 && (
          <Button
            small look="secondary"
            onClick={() =>
              downloadCsv(`${data.name} wyniki`, [
                ["Alias", "Ukończone", "Zadane", "Próby", "Skuteczność %", "Czas (min)", "Ostatnia aktywność"],
                ...shown.map((student) => [
                  student.alias, student.completed, assigned, student.attempts, student.effectiveness ?? "",
                  Math.round(student.durationSeconds / 60), student.lastActiveAt ? lastSeen(student) : "",
                ]),
              ])
            }
          >
            Eksport CSV
          </Button>
        )}
      </div>

      {data.students.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">Klasa jest pusta. Wybierz „Dodaj uczniów”, i podaj numery z dziennika.</p>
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
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-white/15 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4">Alias</th><th className="p-4">Moja notatka</th><th className="p-4">Ukończone</th>
                  <th className="p-4">Skuteczność</th><th className="p-4">Czas</th><th className="p-4">Ostatnia aktywność</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((student) => (
                  <tr key={student.id} className={`border-b border-white/5 last:border-0 ${student.isActive ? "" : "opacity-60"}`}>
                    <td className="p-4">
                      <button type="button" onClick={() => setOpened(student.id)} className="font-bold text-white underline decoration-white/30 underline-offset-4 hover:decoration-pink-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400">
                        {student.alias}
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
                    <td className="p-4 text-slate-200">{formatDuration(student.durationSeconds)}</td>
                    <td className="p-4 text-slate-300">{lastSeen(student)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className="p-8 text-center text-sm text-slate-400">Nikt nie pasuje do filtra.</p>}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Skuteczność i czas dotyczą zadań od Ciebie. Każdy uczeń dostaje pytania o innej trudności, więc umiejętności lepiej porównać w postępie po kliknięciu aliasu. Alias to klasa i numer z dziennika. Uczniowie są w kolejności z dziennika, a ich imion nie zapisujemy. Notatki przy aliasach zostają tylko w tej przeglądarce: nie wysyłamy ich na serwer i nie ma ich w pliku CSV.
          </p>
        </>
      )}

      {opened && (
        <StudentModal
          id={opened} note={notes[opened]} readOnly={data.archivedAt !== null} change={change}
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

function StudentModal({
  id, note, readOnly, change, onClose, onNewPin,
}: {
  id: string; note?: string; readOnly: boolean; change: (work: () => Promise<unknown>) => Promise<void>;
  onClose: () => void; onNewPin: (card: StudentCard) => void;
}) {
  const { data, error, reload } = useApi<StudentDetails>(`school/students/${id}`);
  const [asking, setAsking] = useState<"pin" | "delete" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const student = data?.student;

  return (
    <Modal wide title={student ? `${student.alias}${note ? ` (${note})` : ""}` : "Uczeń"} onClose={onClose}>
      {!data || !student ? (
        <Loading error={error} retry={reload} />
      ) : (
        <>
          <p className="text-sm text-slate-300">
            {plural(student.attempts, "próba", "próby", "prób")} · skuteczność {formatPercent(student.effectiveness)} · {formatDuration(student.durationSeconds)} nauki · ostatnio: {lastSeen(student)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {!readOnly && (
              <>
                <Button small look="secondary" onClick={() => setAsking("pin")}>Nowy PIN</Button>
                <Button
                  small look="secondary"
                  onClick={() => void change(async () => {
                    await api("POST", `school/students/${id}/active`, { isActive: !student.isActive });
                    await reload();
                  })}
                >
                  {student.isActive ? "Wyłącz konto" : "Włącz konto"}
                </Button>
              </>
            )}
            <Button small look="danger" onClick={() => setAsking("delete")}>Usuń ucznia</Button>
          </div>
          {problem && <Notice tone="error" className="mt-4">{problem}</Notice>}

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Postęp w działach</h3>
          <StudentProgress id={id} />

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Podejścia</h3>
          {data.attempts.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">Nie ma jeszcze ukończonych podejść.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {data.attempts.map((attempt) => (
                <details key={attempt.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <summary className="cursor-pointer text-sm text-slate-300">
                    <b className="text-white">{attempt.department}</b> · {attempt.correct} z {attempt.total} · {formatDuration(attempt.durationSeconds)} · {formatDateTime(attempt.finishedAt)}
                  </summary>
                  <div className="mt-4">
                    <TaskReviewList tasks={attempt.tasks} />
                    {attempt.tasks.length < attempt.total && <p className="mt-3 text-sm text-slate-400">Brakuje zadań: {attempt.total - attempt.tasks.length}. Uczeń ich nie rozwiązał albo treść jest chwilowo niedostępna.</p>}
                  </div>
                </details>
              ))}
            </div>
          )}
        </>
      )}

      {asking === "pin" && student && (
        <Confirm
          title={`Nadać nowy PIN dla ${student.alias}?`} action="Nadaj nowy PIN" onClose={() => setAsking(null)}
          onConfirm={async () => {
            try {
              onNewPin(await api<StudentCard>("POST", `school/students/${id}/pin`));
            } catch (failure) {
              setProblem(messageOf(failure));
              setAsking(null);
            }
          }}
        >
          Stary PIN przestanie działać, a uczeń zostanie wylogowany ze wszystkich urządzeń. Wyniki zostają.
        </Confirm>
      )}
      {asking === "delete" && student && (
        <Confirm
          title={`Usunąć ${student.alias}?`} action="Usuń na stałe" onClose={() => setAsking(null)}
          onConfirm={async () => {
            await change(async () => {
              await api("DELETE", `school/students/${id}`);
              forgetNotes([id]);
            });
            onClose();
          }}
        >
          Konto, wyniki i cała nauka tego ucznia w aplikacji znikną z bazy. Tego nie da się cofnąć.
        </Confirm>
      )}
    </Modal>
  );
}

/** Liczy go algorytm z całej nauki ucznia: z zadań od nauczyciela i z własnych ćwiczeń. */
function StudentProgress({ id }: { id: string }) {
  const { data, error, reload } = useApi<GradeProgress>(`school/students/${id}/progress`);
  if (!data) return <Loading error={error} retry={reload} />;
  const percent = (progress: number) => Math.floor(100 * progress);
  const started = data.departments.filter((department) => department.progress);
  if (started.length === 0) return <p className="mt-3 text-sm text-slate-400">Uczeń nie opanował jeszcze żadnej umiejętności.</p>;
  return (
    <div className="mt-3 space-y-3">
      {started.map((department) => (
        <details key={department.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <summary className="cursor-pointer text-sm text-slate-300">
            <b className="text-white">{department.name}</b> · {percent(department.progress!)}%
            <Bar className="mt-2" value={percent(department.progress!)} label={`Postęp: ${department.name}`} />
          </summary>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            {department.topics.filter((topic) => topic.progress !== null).map((topic) => (
              <li key={topic.name} className="flex justify-between gap-4"><span>{topic.name}</span><b className="text-white">{percent(topic.progress!)}%</b></li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
