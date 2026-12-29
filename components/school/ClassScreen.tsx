"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, messageOf, useApi } from "@/lib/school/api";
import { formatDate, formatDuration, formatPercent, plural, students as countStudents } from "@/lib/school/format";
import { forgetNotes } from "@/lib/school/notes";
import type { AssignmentRow, ClassDashboard, ClassStats, StudentCard } from "@/lib/school/types";
import { AddStudents, NewAssignment, NewLiveRoom } from "./ClassForms";
import { ClassStatsSection } from "./ClassStatsSection";
import { PinCards } from "./PinCards";
import { Shell } from "./Shell";
import { StudentsTable } from "./StudentsTable";
import { TeacherTopics, useTeacherTopics } from "./TeacherTopics";
import { Button, Confirm, CopyButton, Loading, Notice } from "./ui";

type Dialog = "students" | "assignment" | "live" | "archive" | "delete" | null;

export function ClassScreen({ id }: { id: string }) {
  const router = useRouter();
  const { data, error, reload } = useApi<ClassDashboard>(`school/classes/${encodeURIComponent(id)}`);
  // Osobno, bo model liczy je dłużej niż resztę ekranu.
  const stats = useApi<ClassStats>(`school/classes/${encodeURIComponent(id)}/stats`);
  const topics = useTeacherTopics(id);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [cards, setCards] = useState<StudentCard[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [removing, setRemoving] = useState<AssignmentRow | null>(null);
  const close = () => setDialog(null);

  /** Krótka zmiana bez formularza; błąd trafia nad tabelę. */
  const change = async (work: () => Promise<unknown>) => {
    setProblem(null);
    try {
      await work();
      await reload();
      void stats.reload();
    } catch (failure) {
      setProblem(messageOf(failure));
    }
  };

  if (!data) {
    return <Shell home="/szkola/panel" title="Panel nauczyciela"><Loading error={error} retry={reload} /></Shell>;
  }

  const { summary } = data;
  const tiles = [
    { label: "Uczniowie", value: String(summary.students), note: `${summary.studentsWithAttempts} z co najmniej jedną próbą` },
    { label: "Średnia skuteczność", value: formatPercent(summary.effectiveness), note: "poprawne odpowiedzi w zadaniach od Ciebie" },
    { label: "Ukończone zadania", value: formatPercent(summary.completion), note: `zadane działy: ${data.assignments.length}` },
    { label: "Czas nauki", value: formatDuration(summary.durationSeconds), note: "zadania od Ciebie, łącznie cała klasa" },
  ];

  return (
    <Shell home="/szkola/panel" title="Panel nauczyciela">
      <Link href="/szkola/panel" className="text-sm font-semibold text-pink-300 hover:text-pink-200">← Moje klasy</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white">{data.name}</h1>
          <p className="mt-1 text-sm text-slate-400">{data.school} · poziom {data.grade}</p>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-300">
            Kod klasy: <span className="font-mono text-lg font-bold tracking-widest text-white">{data.code}</span>
            <CopyButton text={`${location.origin}/szkola/uczen?klasa=${data.code}`} label="Kopiuj link do logowania" />
          </p>
        </div>
        {!data.archivedAt && (
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setDialog("assignment")}>Zadaj dział</Button>
            <Button look="secondary" onClick={() => setDialog("live")}>Quiz na żywo</Button>
            <Button look="secondary" onClick={() => setDialog("students")}>Dodaj uczniów</Button>
          </div>
        )}
      </div>

      {data.archivedAt && (
        <Notice tone="warning" className="mt-6">
          Klasa jest w archiwum od {formatDate(data.archivedAt)}. Uczniowie nie mogą się logować. Po 12 miesiącach w archiwum klasa i wyniki zostaną trwale usunięte.
          <div className="mt-3">
            <Button small look="secondary" onClick={() => void change(() => api("POST", `school/classes/${data.id}/archive`, { archived: false }))}>Przywróć klasę</Button>
          </div>
        </Notice>
      )}
      {(problem ?? error) && <Notice tone="error" className="mt-6">{problem ?? error}</Notice>}

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">{tile.label}</dt>
            <dd className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{tile.value}</dd>
            <dd className="mt-1 text-xs text-slate-400">{tile.note}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-white">Zadane działy</h2>
        {data.assignments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">Nic jeszcze nie zadano. Wybierz „Zadaj dział”, a zadania pojawią się u uczniów.</p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {data.assignments.map((assignment) => (
              <li key={assignment.id} className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                <div>
                  <p className="font-bold text-white">{assignment.department}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {plural(assignment.taskCount, "pytanie", "pytania", "pytań")} · {assignment.timeLimitMinutes ? `limit ${assignment.timeLimitMinutes} min` : "bez limitu czasu"} · {formatDate(assignment.createdAt)}
                  </p>
                  <p className="mt-3 text-sm text-slate-300">
                    Ukończyło {assignment.finishedBy} z {summary.students} · skuteczność {formatPercent(assignment.effectiveness)}
                  </p>
                </div>
                {!data.archivedAt && <Button small look="quiet" onClick={() => setRemoving(assignment)}>Usuń</Button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-white">Tematy dla całej klasy</h2>
        <TeacherTopics topics={topics} grade={data.grade} readOnly={data.archivedAt !== null} />
      </section>

      <ClassStatsSection data={stats.data} grade={data.grade} error={stats.error} retry={stats.reload} topics={data.archivedAt ? undefined : topics} />

      <StudentsTable data={data} stats={stats.data} change={change} onNewPin={(card) => setCards([card])} />

      <section className="mt-12 flex flex-wrap gap-3 border-t border-white/10 pt-6">
        {!data.archivedAt && <Button small look="quiet" onClick={() => setDialog("archive")}>Przenieś klasę do archiwum</Button>}
        <Button small look="quiet" onClick={() => setDialog("delete")}>Usuń klasę na stałe</Button>
      </section>

      {dialog === "students" && (
        <AddStudents
          data={data}
          onClose={close}
          onCreated={(created) => {
            setCards(created);
            close();
            void reload();
          }}
        />
      )}
      {dialog === "assignment" && (
        <NewAssignment
          data={data}
          onClose={close}
          onCreated={() => {
            close();
            void reload();
          }}
        />
      )}
      {dialog === "live" && <NewLiveRoom data={data} onClose={close} />}
      {cards && <PinCards cards={cards} className={data.name} classCode={data.code} onClose={() => setCards(null)} />}

      {dialog === "archive" && (
        <Confirm
          title="Przenieść klasę do archiwum?" action="Przenieś do archiwum" onClose={close}
          onConfirm={async () => {
            await change(() => api("POST", `school/classes/${data.id}/archive`, { archived: true }));
            close();
          }}
        >
          Uczniowie nie będą mogli się logować, a wyniki zostaną do wglądu. Klasę możesz przywrócić. Po 12 miesiącach w archiwum usuniemy ją na stałe.
        </Confirm>
      )}
      {dialog === "delete" && (
        <Confirm
          title={`Usunąć klasę ${data.name}?`} action="Usuń na stałe" onClose={close}
          onConfirm={async () => {
            try {
              await api("DELETE", `school/classes/${data.id}`);
              forgetNotes(data.students.map((student) => student.id));
              router.push("/szkola/panel");
            } catch (failure) {
              setProblem(messageOf(failure));
              close();
            }
          }}
        >
          Znikną {countStudents(data.students.length)}, zadania, wszystkie wyniki i nauka uczniów w aplikacji. Tego nie da się cofnąć.
        </Confirm>
      )}
      {removing && (
        <Confirm
          title="Usunąć zadanie?" action="Usuń zadanie" onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await change(() => api("DELETE", `school/assignments/${removing.id}`));
            setRemoving(null);
          }}
        >
          Dział „{removing.department}” zniknie u uczniów razem ze wszystkimi wynikami tego zadania.
        </Confirm>
      )}
    </Shell>
  );
}
