"use client";

import React, { useState } from "react";
import { Choice } from "@/components/admin/Choice";
import { DayColumns } from "@/components/admin/DayColumns";
import { departmentName } from "@/lib/school/curriculum";
import { formatLevel, formatPercent, students } from "@/lib/school/format";
import type { ClassProgress, ClassStats, TopicState } from "@/lib/school/types";
import { DepartmentRow, GradeWeeks } from "./ProgressParts";
import type { ClassTopics } from "./TeacherTopics";
import { TopicProfile, type Profile } from "./TopicProfile";
import { Button, Card, Loading, Notice } from "./ui";

type Source = "all" | "own";

const SOURCES: [Source, string][] = [["all", "Cała nauka"], ["own", "Bez zadań od Ciebie"]];
const SHOWN = 5;

const number = (value: number) => value.toLocaleString("pl-PL");
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** To, co uczeń widzi w aplikacji na ekranie „Twoje postępy”, ale dla całej klasy. */
export function ClassStatsSection({
  data, grade, error, retry, topics,
}: { data: ClassStats | null; grade: number; error: string | null; retry: () => void; topics?: ClassTopics }) {
  const [source, setSource] = useState<Source>("all");
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold text-white">Statystyki klasy z aplikacji</h2>
        <Choice label="Z czego liczyć" options={SOURCES} value={source} onChange={setSource} />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        {source === "all" ? "Wszystko, co uczniowie robią w aplikacji: zadania od Ciebie i własne ćwiczenia." : "Tylko to, co uczniowie sami wybierają w aplikacji."} Bez wyłączonych kont.
      </p>
      <div className="mt-4">
        {data ? <Stats key={source} stats={data} grade={grade} source={source} retry={retry} topics={topics} /> : <Loading error={error} retry={retry} />}
      </div>
    </section>
  );
}

function Stats({
  stats, grade, source, retry, topics,
}: { stats: ClassStats; grade: number; source: Source; retry: () => void; topics?: ClassTopics }) {
  const work = stats[source];
  const { progress } = work;
  const tiles = [
    { label: "Aktywni w 7 dni", value: `${work.activeStudents} z ${stats.students}` },
    { label: "Rozwiązane zadania", value: number(work.answered) },
    { label: "Dobre odpowiedzi", value: formatPercent(work.answered ? Math.round((100 * work.correct) / work.answered) : null) },
    { label: "Punkty", value: number(work.points) },
    { label: "Średni poziom", value: progress && progress.level !== null ? formatLevel(progress.level) : "–" },
  ];
  return (
    <>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 max-lg:last:col-span-2">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">{tile.label}</dt>
            <dd className="mt-2 text-2xl font-extrabold text-white">{tile.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        Poziom mówi, ile z 10 typowych zadań uczeń rozwiązałby teraz bez pomocy. To przypuszczenie algorytmu z jego odpowiedzi, a nie ocena.
      </p>

      {progress && progress.learners > 0 && (
        <>
          <Card className="mt-4">
            <h3 className="text-sm font-bold text-white">Profil klasy</h3>
            <p className="mb-4 mt-1 text-xs text-slate-400">Przy temacie jest liczba uczniów. Kto nic z niego nie robił, liczy się do „nie wiadomo”.</p>
            <TopicProfile profile={classProfile(progress, stats.students)} topics={topics} />
          </Card>
          <Card className="mt-4">
            <h3 className="mb-4 text-sm font-bold text-white">Postęp klasy</h3>
            <GradeWeeks departments={progress.departments} grade={grade} />
          </Card>
        </>
      )}

      <div className="mt-4 gap-4 lg:columns-2 [&>*]:mb-4 [&>*]:break-inside-avoid">
        <Card>
          <DayColumns
            title="Zadania z ostatnich 7 dni" dates={work.week.map((day) => day.date)}
            series={[
              { label: "dobrze", color: "#338ced", values: work.week.map((day) => day.correct) },
              { label: "z błędem", color: "#e76624", values: work.week.map((day) => day.answered - day.correct) },
            ]}
          />
        </Card>
        {stats.arena && (
          <Box title="Arena Domat">
            <p className="text-sm text-slate-300">Średni poziom: <b className="text-white">{number(stats.arena.level)} z {stats.arena.maxLevel}</b></p>
            <p className="mt-2 text-sm text-slate-300">
              Wygrane: {number(stats.arena.wins)}, przegrane: {number(stats.arena.losses)}. Uczniowie z co najmniej jedną walką: {stats.arena.players}.
            </p>
          </Box>
        )}
        {progress && progress.learners > 0 && <Learning progress={progress} />}
      </div>
      {!progress && (
        <Notice tone="warning" className="mt-4">
          Nie udało się wczytać poziomu, tematów i błędów. Pozostałe liczby są aktualne.
          <div className="mt-3"><Button small look="secondary" onClick={retry}>Spróbuj ponownie</Button></div>
        </Notice>
      )}
      {progress?.learners === 0 && (
        <p className="mt-4 text-sm text-slate-400">
          {source === "all" ? "Tematy i poziom pojawią się po pierwszych zadaniach uczniów." : "Uczniowie nie ćwiczyli jeszcze sami w aplikacji."}
        </p>
      )}
    </>
  );
}

/** Temat jest w każdej grupie, w której jest choć jeden uczeń, a w „nie wiadomo” dopiero od połowy klasy. */
function classProfile(progress: ClassProgress, everyone: number): Profile {
  const topics = progress.departments.flatMap((department) => department.topics
    .filter((topic) => topic.states && topic.progress !== null)
    .map((topic) => ({ department: department.id, note: departmentName(department.name), name: topic.name, states: topic.states! })));
  const group = (state: TopicState, silent = 0, least = 1) => topics
    .map((topic) => ({ ...topic, count: (topic.states[state] ?? 0) + silent }))
    .filter((topic) => topic.count >= least)
    .sort((a, b) => b.count - a.count)
    .map(({ department, name, note, count }) => ({ department, name, note, value: `${count} z ${everyone}` }));
  return { weak: group("WEAK"), strong: group("STRONG"), unknown: group("UNKNOWN", everyone - progress.learners, everyone / 2) };
}

function Learning({ progress }: { progress: ClassProgress }) {
  const { growth } = progress;
  const departments = progress.departments.filter((department) => department.history?.length || department.progress);
  const guesses = progress.departments
    .flatMap((department) => department.topics.map((topic) => ({ department: department.id, name: topic.name, prediction: topic.prediction })))
    .filter((topic) => topic.prediction !== null)
    .sort((a, b) => a.prediction!.share - b.prediction!.share);
  return (
    <>
      <Box title="Postęp z ostatnich 30 dni">
        {growth.gained === 0 ? <Empty>Nikt nie opanował w tym czasie nowej umiejętności.</Empty> : (
          <p className="text-sm leading-relaxed text-slate-300">
            Nowo opanowane umiejętności: <b className="text-white">{number(growth.gained)}</b>, w tym po wcześniejszych błędach: <b className="text-white">{number(growth.learned)}</b>. Uczniowie z postępem: {growth.learners}.
          </p>
        )}
      </Box>
      <Box title="Warto przećwiczyć z klasą">
        <LongList
          items={progress.gaps} empty="Nie ma teraz umiejętności z powtarzającymi się błędami."
          row={(gap) => <Row key={`${gap.topic} ${gap.name}`} name={gap.name} note={`${gap.topic} (klasa ${gap.grade})`} value={students(gap.learners)} />}
        />
      </Box>
      <Box title="Najczęstsze błędy z ostatnich 30 dni">
        <LongList
          items={progress.mistakes} empty="Żaden rodzaj błędu się nie powtarza."
          row={(mistake) => (
            <Row
              key={mistake.id} name={mistake.name} value={`${number(mistake.count)} razy`}
              note={`${students(mistake.learners)}${mistake.topic ? `, najczęściej w temacie: ${mistake.topic}` : ""}`}
            >
              {mistake.tip}
            </Row>
          )}
        />
      </Box>
      <Box title="Poziom w tematach, od najsłabszego">
        <LongList
          items={guesses} empty="Pojawi się, gdy uczniowie rozwiążą co najmniej 5 zadań z jednego tematu."
          row={(topic) => <Row key={`${topic.department} ${topic.name}`} name={topic.name} note={students(topic.prediction!.learners)} value={formatLevel(topic.prediction!.share)} />}
        />
      </Box>
      <Box title="Opanowane umiejętności">
        <LongList
          items={progress.mastered} empty="Pojawią się po kilku zadaniach z tego samego tematu."
          row={(skill) => <Row key={`${skill.topic} ${skill.name}`} name={skill.name} note={skill.topic} value={students(skill.learners)} />}
        />
      </Box>
      <Box title="Działy">
        <p className="mb-4 text-xs text-slate-400">Średnia uczniów z co najmniej jednym zadaniem ({progress.learners}).</p>
        {departments.length === 0 ? <Empty>Uczniowie nie ćwiczyli jeszcze działów z tego poziomu.</Empty> : (
          <div className="space-y-4">{departments.map((department) => <DepartmentRow key={department.id} department={department} />)}</div>
        )}
      </Box>
    </>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return <Card><h3 className="mb-4 text-sm font-bold text-white">{title}</h3>{children}</Card>;
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-slate-400">{children}</p>;

function Row({ name, note, value, children }: { name: string; note: string; value: string; children?: React.ReactNode }) {
  return (
    <li className="text-sm">
      <div className="flex justify-between gap-4">
        <span className="font-semibold text-white">{capital(name)}<span className="block text-xs font-normal text-slate-400">{note}</span></span>
        <b className="shrink-0 text-white">{value}</b>
      </div>
      {children && <p className="mt-1 text-slate-300">{children}</p>}
    </li>
  );
}

function LongList<T>({ items, row, empty }: { items: T[]; row: (item: T) => React.ReactNode; empty: string }) {
  const [all, setAll] = useState(false);
  if (items.length === 0) return <Empty>{empty}</Empty>;
  return (
    <>
      <ul className="space-y-3">{(all ? items : items.slice(0, SHOWN)).map(row)}</ul>
      {items.length > SHOWN && (
        <Button small look="quiet" className="mt-3" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Zwiń" : `Pokaż wszystkie (${items.length})`}
        </Button>
      )}
    </>
  );
}
