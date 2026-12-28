import React from "react";
import { departmentName } from "@/lib/school/curriculum";
import { formatDay, tasks } from "@/lib/school/format";
import type { DepartmentProgress, WeekProgress } from "@/lib/school/types";
import { Bar } from "./ui";

const percent = (share: number) => Math.floor(100 * share);
/** Na początku nauki liczy się każda dziesiąta procenta. */
const exact = (share: number) => `${(100 * share).toLocaleString("pl-PL", { maximumFractionDigits: share < 0.1 ? 1 : 0 })}%`;

/** Ile było opanowane na koniec kolejnych tygodni; ostatni słupek to teraz. */
export function WeekBars({ weeks }: { weeks: Pick<WeekProgress, "week" | "progress">[] }) {
  const top = Math.max(...weeks.map((week) => week.progress), 0.01);
  return (
    <ol className="mt-2 flex items-end gap-1">
      {weeks.map((week, index) => (
        <li key={week.week} className="min-w-0 flex-1 text-center text-[11px] text-slate-400">
          <span className="font-bold text-white">{exact(week.progress)}</span>
          <span className="mx-auto mt-1 block w-full max-w-6 rounded-t bg-pink-600" style={{ height: 2 + (60 * week.progress) / top }} />
          <span className="mt-1 block border-t border-white/10 pt-1">{index === weeks.length - 1 ? "teraz" : formatDay(week.week)}</span>
        </li>
      ))}
    </ol>
  );
}

/** Cały materiał klasy tydzień po tygodniu: średnia działów. Dział bez zadań ma w niej 0. */
export function GradeWeeks({ departments, grade }: { departments: DepartmentProgress[]; grade: number }) {
  const measured = departments.filter((department) => department.progress !== null);
  const days = [...new Set(measured.flatMap((department) => (department.history ?? []).map((week) => week.week)))].sort();
  if (days.length === 0) return <p className="text-sm text-slate-400">Wykres pojawi się po pierwszych zadaniach z materiału klasy {grade}.</p>;
  const weeks = days.map((day) => ({
    week: day,
    progress: measured.reduce((sum, department) => sum + (department.history?.find((week) => week.week === day)?.progress ?? 0), 0) / measured.length,
  }));
  return (
    <>
      <p className="text-xs text-slate-400">Ile materiału klasy {grade} było opanowane na koniec tygodnia</p>
      <WeekBars weeks={weeks} />
    </>
  );
}

/** Pasek działu, a po rozwinięciu kolejne tygodnie i tematy. */
export function DepartmentRow({ department }: { department: DepartmentProgress }) {
  const name = departmentName(department.name);
  const share = percent(department.progress ?? 0);
  const now = department.history?.at(-1);
  return (
    <details>
      <summary className="cursor-pointer text-sm text-slate-300">
        <b className="text-white">{name}</b> · {share}%
        <Bar className="mt-2" value={share} label={`Postęp: ${name}`} />
      </summary>
      {now && (
        <>
          <p className="mt-4 text-xs text-slate-400">Ile działu było opanowane na koniec tygodnia</p>
          <WeekBars weeks={department.history!} />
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
