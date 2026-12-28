"use client";

import React, { useState } from "react";
import { api, messageOf, useApi } from "@/lib/school/api";
import { departmentName } from "@/lib/school/curriculum";
import { formatDateTime, formatDuration, formatLevel, formatPercent, lastSeen, plural } from "@/lib/school/format";
import { forgetNotes } from "@/lib/school/notes";
import type { ClassProgress, GradeProgress, StudentCard, StudentDetails } from "@/lib/school/types";
import { TaskReviewList } from "./TaskReviewList";
import { Bar, Button, Confirm, Loading, Modal, Notice } from "./ui";

/** Jeden uczeń: konto, postęp w działach i podejścia do zadań. */
export function StudentModal({
  id, own, note, readOnly, change, onClose, onNewPin,
}: {
  id: string; own?: ClassProgress["students"][number]; note?: string; readOnly: boolean; change: (work: () => Promise<unknown>) => Promise<void>;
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
            {plural(student.attempts, "próba", "próby", "prób")} · skuteczność {formatPercent(student.effectiveness)} · {formatDuration(student.durationSeconds)} nauki · ostatnio: {lastSeen(student.lastActiveAt)}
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

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Własna nauka, bez zadań od Ciebie</h3>
          <OwnLearning own={own} />

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Postęp w działach z całej nauki</h3>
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

const percent = (progress: number) => Math.floor(100 * progress);

function OwnLearning({ own }: { own?: ClassProgress["students"][number] }) {
  if (!own?.topics.length) return <p className="mt-3 text-sm text-slate-400">Nie ma jeszcze postępu z samodzielnych ćwiczeń z poziomu tej klasy.</p>;
  return (
    <>
      <p className="mt-3 text-sm text-slate-300">
        Poziom: <b className="text-white">{own.level === null ? "za mało zadań" : formatLevel(own.level)}</b>
      </p>
      <ul className="mt-3 space-y-2 text-sm text-slate-300">
        {own.topics.map((topic) => (
          <li key={`${topic.department} ${topic.name}`} className="flex justify-between gap-4">
            <span>{topic.name}<span className="block text-xs text-slate-400">{departmentName(topic.department)}</span></span>
            <span className="shrink-0 text-right">
              <b className="text-white">{percent(topic.progress)}%</b>
              {topic.prediction !== null && <span className="block text-xs text-slate-400">{formatLevel(topic.prediction)}</span>}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Liczy go algorytm z całej nauki ucznia: z zadań od nauczyciela i z własnych ćwiczeń. */
function StudentProgress({ id }: { id: string }) {
  const { data, error, reload } = useApi<GradeProgress>(`school/students/${id}/progress`);
  if (!data) return <Loading error={error} retry={reload} />;
  const started = data.departments.filter((department) => department.progress);
  if (started.length === 0) return <p className="mt-3 text-sm text-slate-400">Uczeń nie opanował jeszcze żadnej umiejętności.</p>;
  return (
    <div className="mt-3 space-y-3">
      {started.map((department) => (
        <details key={department.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <summary className="cursor-pointer text-sm text-slate-300">
            <b className="text-white">{departmentName(department.name)}</b> · {percent(department.progress!)}%
            <Bar className="mt-2" value={percent(department.progress!)} label={`Postęp: ${departmentName(department.name)}`} />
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
