"use client";

import React, { useState } from "react";
import { formatDay } from "@/lib/school/format";

export interface Series {
  label: string;
  color: string;
  /** Wartości kolejnych dni, od najstarszego. */
  values: number[];
}

export const BLUE = "#338ced";
export const ORANGE = "#e76624";
const HEIGHT = 140;

/** Najmniejsza „okrągła” liczba nie mniejsza od podanej, podzielna przez 2, żeby środek osi też był całkowity. */
function roundUp(value: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  return [2, 4, 6, 8, 10, 20].map((step) => step * power).find((step) => step >= value)!;
}

/** Słupki dzień po dniu. Kilka serii układa się w jeden słupek, od dołu. Wszystkie liczby są też w tabeli pod wykresami. */
export function DayColumns({ title, dates, series }: { title: string; dates: string[]; series: Series[] }) {
  const [active, setActive] = useState<number | null>(null);
  const totals = dates.map((_, day) => series.reduce((sum, item) => sum + item.values[day], 0));
  const top = roundUp(Math.max(...totals));
  const shown = active ?? dates.length - 1;
  const read = (day: number) => series.map((item) => `${item.label}: ${item.values[day]}`).join(", ");

  return (
    <figure className="min-w-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        <p className="flex flex-wrap gap-x-3 text-xs text-slate-300" aria-hidden>
          <span className="text-slate-400">{active === null ? "dziś" : formatDay(dates[shown])}</span>
          {series.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color }} />
              <strong className="text-white">{item.values[shown].toLocaleString("pl-PL")}</strong> {item.label}
            </span>
          ))}
        </p>
      </figcaption>

      <div className="mt-4 grid grid-cols-[auto_1fr] gap-x-2">
        <div className="flex flex-col justify-between text-right text-[11px] leading-none tabular-nums text-slate-400" style={{ height: HEIGHT }} aria-hidden>
          {[top, top / 2, 0].map((tick) => <span key={tick}>{tick.toLocaleString("pl-PL")}</span>)}
        </div>
        <div className="relative" style={{ height: HEIGHT }} onPointerLeave={() => setActive(null)}>
          {[0, 50, 100].map((line) => (
            <span key={line} className="absolute inset-x-0 h-px bg-white/10" style={{ top: `${line}%` }} />
          ))}
          <div className="absolute inset-0 flex" role="group" aria-label={title}>
            {dates.map((date, day) => (
              <div
                key={date}
                role="img"
                tabIndex={day === shown ? 0 : -1}
                aria-label={`${formatDay(date)}: ${read(day)}`}
                onPointerEnter={() => setActive(day)}
                onPointerDown={() => setActive(day)}
                onFocus={() => setActive(day)}
                onBlur={() => setActive(null)}
                onKeyDown={(event) => {
                  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
                  const next = step && event.currentTarget.parentElement?.children[day + step];
                  if (next instanceof HTMLElement) {
                    event.preventDefault();
                    next.focus();
                  }
                }}
                className={`flex h-full flex-1 flex-col-reverse items-center gap-0.5 rounded-sm px-px focus:outline-none ${active === day ? "bg-white/10" : ""}`}
              >
                {series.map((item, index) => item.values[day] > 0 && (
                  <span
                    key={item.label}
                    className={`w-full max-w-6 ${series.slice(index + 1).some((above) => above.values[day] > 0) ? "" : "rounded-t"}`}
                    style={{ background: item.color, height: `${(100 * item.values[day]) / top}%`, minHeight: 2 }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <span />
        <div className="mt-2 flex justify-between text-[11px] text-slate-400" aria-hidden>
          <span>{formatDay(dates[0])}</span>
          <span>{formatDay(dates[Math.floor(dates.length / 2)])}</span>
          <span>dziś</span>
        </div>
      </div>
    </figure>
  );
}
