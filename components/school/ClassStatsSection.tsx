"use client";

import React, { useState } from "react";
import { Choice } from "@/components/admin/Choice";
import { DayColumns } from "@/components/admin/DayColumns";
import { departmentName } from "@/lib/school/curriculum";
import { formatDay, formatLevel, formatPercent, students, tasks } from "@/lib/school/format";
import type { ClassProgress, ClassStats } from "@/lib/school/types";
import { Bar, Button, Card, Loading, Notice } from "./ui";

type Source = "all" | "own";

const SOURCES: [Source, string][] = [["all", "Cała nauka"], ["own", "Bez zadań od Ciebie"]];
const SHOWN = 5;

const number = (value: number) => value.toLocaleString("pl-PL");
const percent = (share: number) => Math.floor(100 * share);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** To, co uczeń widzi w aplikacji na ekranie „Twoje postępy”, ale dla całej klasy. */
export function ClassStatsSection({ data, error, retry }: { data: ClassStats | null; error: string | null; retry: () => void }) {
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
        {data ? <Stats key={source} stats={data} source={source} retry={retry} /> : <Loading error={error} retry={retry} />}
      </div>
    </section>
  );
}

function Stats({ stats, source, retry }: { stats: ClassStats; source: Source; retry: () => void }) {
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

function Learning({ progress }: { progress: ClassProgress }) {
  const { growth } = progress;
  const departments = progress.departments.filter((department) => department.history.length > 0 || department.progress);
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
          <div className="space-y-4">{departments.map((department) => <Department key={department.id} department={department} />)}</div>
        )}
      </Box>
    </>
  );
}

function Department({ department }: { department: ClassProgress["departments"][number] }) {
  const name = departmentName(department.name);
  const share = department.progress ?? 0;
  const top = Math.max(...department.history.map((week) => week.progress), 0.01);
  const now = department.history.at(-1);
  return (
    <details>
      <summary className="cursor-pointer text-sm text-slate-300">
        <b className="text-white">{name}</b> · {percent(share)}%
        <Bar className="mt-2" value={percent(share)} label={`Postęp: ${name}`} />
      </summary>
      {now && (
        <>
          <p className="mt-4 text-xs text-slate-400">Ile działu było opanowane na koniec tygodnia</p>
          <ol className="mt-2 flex items-end gap-1">
            {department.history.map((week) => (
              <li key={week.week} className="min-w-0 flex-1 text-center text-[11px] text-slate-400" title={`zadania ${week.answered}, dobrze ${week.correct}`}>
                <span className="font-bold text-white">{percent(week.progress)}%</span>
                <span className="mx-auto mt-1 block w-full max-w-6 rounded-t bg-pink-600" style={{ height: 2 + (60 * week.progress) / top }} />
                <span className="mt-1 block border-t border-white/10 pt-1">{week === now ? "teraz" : formatDay(week.week)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-slate-400">W tym tygodniu: {tasks(now.answered)}, dobrze {now.correct}.</p>
        </>
      )}
      <ul className="mt-4 space-y-2 text-sm text-slate-300">
        {department.topics.filter((topic) => topic.progress !== null).map((topic) => (
          <li key={topic.name} className="flex justify-between gap-4"><span>{topic.name}</span><b className="text-white">{percent(topic.progress!)}%</b></li>
        ))}
      </ul>
    </details>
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
