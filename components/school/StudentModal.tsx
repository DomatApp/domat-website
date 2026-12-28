"use client";

import React, { useState } from "react";
import { api, messageOf, useApi } from "@/lib/school/api";
import { departmentName } from "@/lib/school/curriculum";
import { formatDateTime, formatDuration, formatLevel, formatPercent, lastSeen, plural } from "@/lib/school/format";
import { forgetNotes } from "@/lib/school/notes";
import type { ClassProgress, GradeProgress, StudentCard, StudentDetails, TopicState } from "@/lib/school/types";
import { TaskReviewList } from "./TaskReviewList";
import { TeacherTopics, useTeacherTopics, type ClassTopics } from "./TeacherTopics";
import { DepartmentRow, GradeWeeks } from "./ProgressParts";
import { TopicProfile, type Profile } from "./TopicProfile";
import { Button, Confirm, Loading, Modal, Notice } from "./ui";

/** Jeden uczeń: konto, profil, postęp i podejścia do zadań. */
export function StudentModal({
  id, classId, grade, own, note, readOnly, change, onClose, onNewPin,
}: {
  id: string; classId: string; grade: number; own?: ClassProgress["students"][number]; note?: string; readOnly: boolean; change: (work: () => Promise<unknown>) => Promise<void>;
  onClose: () => void; onNewPin: (card: StudentCard) => void;
}) {
  const { data, error, reload } = useApi<StudentDetails>(`school/students/${id}`);
  const topics = useTeacherTopics(classId, id);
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

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Tematy dla tego ucznia</h3>
          <TeacherTopics topics={topics} grade={grade} readOnly={readOnly} />

          <StudentProfile id={id} topics={readOnly ? undefined : topics} />

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">Własna nauka, bez zadań od Ciebie</h3>
          <OwnLearning own={own} />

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

const TITLE = "mt-6 text-sm font-bold uppercase tracking-wider text-slate-400";

/** Liczy go algorytm z całej nauki ucznia: z zadań od nauczyciela i z własnych ćwiczeń. */
function StudentProfile({ id, topics }: { id: string; topics?: ClassTopics }) {
  const { data, error, reload } = useApi<GradeProgress>(`school/students/${id}/progress`);
  if (!data) return <Loading error={error} retry={reload} />;
  const started = data.departments.filter((department) => department.progress);
  return (
    <>
      {data.departments.some((department) => department.topics.some((topic) => topic.state)) && (
        <>
          <h3 className={TITLE}>Profil ucznia</h3>
          <div className="mt-3"><TopicProfile profile={profileOf(data)} topics={topics} /></div>
        </>
      )}

      <h3 className={TITLE}>Postęp</h3>
      {data.growth && (
        <p className="mt-3 text-sm text-slate-300">
          Umiejętności opanowane w ostatnich {data.growth.days} dniach: <b className="text-white">{data.growth.gained}</b>, w tym po wcześniejszych błędach: <b className="text-white">{data.growth.learned}</b>.
        </p>
      )}
      <div className="mt-3"><GradeWeeks departments={data.departments} grade={data.grade} /></div>
      {started.length > 0 && <div className="mt-6 space-y-4">{started.map((department) => <DepartmentRow key={department.id} department={department} />)}</div>}
    </>
  );
}

function profileOf(data: GradeProgress): Profile {
  const topics = data.departments.flatMap((department) => department.topics.map((topic) => ({ ...topic, department: department.id, note: departmentName(department.name) })));
  const group = (state: TopicState) => topics.filter((topic) => topic.state === state);
  const weak = group("WEAK").map(({ department, name, note }) => ({ department, name, note }));
  // Braki z niższych klas nie mają swojego tematu w tej klasie, więc bierzemy je z ostatnich błędów.
  const earlier = data.gaps.filter((gap) => gap.grade < data.grade && !topics.some((topic) => topic.department === gap.department && topic.name === gap.topic));
  return {
    weak: [...weak, ...[...new Map(earlier.map((gap) => [`${gap.department} ${gap.topic}`, gap])).values()].map((gap) => ({ department: gap.department, name: gap.topic, note: `ostatnio błąd, materiał klasy ${gap.grade}` }))],
    strong: group("STRONG").map(({ department, name, note }) => ({ department, name, note })),
    unknown: group("UNKNOWN").sort((a, b) => (b.answers ?? 0) - (a.answers ?? 0))
      .map(({ department, name, note, answers }) => ({ department, name, note, value: answers ? `${answers} odp.` : "bez zadań" })),
  };
}
