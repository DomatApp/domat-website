"use client";

import React, { useEffect, useState } from "react";
import type { LiveRank, LiveState } from "@/lib/school/types";
import { Notice } from "./ui";

/** Sekundy do końca pytania. Każdy stan z serwera ustawia zegar na nowo. */
export function LiveClock({ state }: { state: LiveState }) {
  const [left, setLeft] = useState(state.millisecondsLeft);
  useEffect(() => {
    const end = performance.now() + state.millisecondsLeft;
    const tick = () => setLeft(Math.max(0, end - performance.now()));
    tick();
    const timer = setInterval(tick, 200);
    return () => clearInterval(timer);
  }, [state]);

  const seconds = Math.ceil(left / 1000);
  const hurry = seconds <= 5;
  return (
    <div className="flex items-center gap-4">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-[width] duration-200 ease-linear ${hurry ? "bg-rose-500" : "bg-gradient-to-r from-blue-500 to-pink-500"}`}
          style={{ width: `${Math.min(100, left / state.seconds / 10)}%` }}
        />
      </div>
      <span role="timer" aria-label={`Zostało ${seconds} sekund`} className={`w-14 text-right text-3xl font-extrabold tabular-nums ${hurry ? "text-rose-300" : "text-white"}`}>
        {seconds}
      </span>
    </div>
  );
}

const MEDALS = ["🥇", "🥈", "🥉"];

export function Ranking({ rows, highlight }: { rows: LiveRank[]; highlight?: string }) {
  return (
    <ol className="space-y-2">
      {rows.map((row) => (
        <li
          key={row.alias}
          className={`flex items-center gap-4 rounded-2xl border px-4 py-3 ${row.alias === highlight ? "border-pink-500/50 bg-pink-500/15" : "border-white/10 bg-white/5"} ${row.connected ? "" : "opacity-60"}`}
        >
          <span className="w-8 text-center text-lg font-extrabold text-slate-300">{(row.points > 0 && MEDALS[row.place - 1]) || row.place}</span>
          <span className="min-w-0 flex-1 truncate font-bold text-white">
            {row.alias}{!row.connected && <span className="ml-2 text-xs font-normal text-slate-400">rozłączony</span>}
          </span>
          <span className="font-extrabold tabular-nums text-white">{row.points} <span className="text-xs font-semibold text-slate-400">pkt</span></span>
        </li>
      ))}
    </ol>
  );
}

export function Reconnecting() {
  return <Notice tone="warning" className="mb-5">Połączenie zostało przerwane. Łączę ponownie, punkty są bezpieczne.</Notice>;
}
