"use client";

import React, { useState } from "react";
import type { TaskView } from "@/lib/school/types";
import { FOCUS } from "./buttonClass";
import { MathText } from "./MathText";
import { Button } from "./ui";

/** Odpowiedź na zadanie: kafelki do wyboru albo pole na liczbę. Po odpowiedzi pokazuje, co było dobrze. */
export function TaskAnswer({
  task, disabled, chosen, correctId, onAnswer,
}: { task: TaskView; disabled: boolean; chosen?: string | null; correctId?: string; onAnswer: (value: string) => void }) {
  const [value, setValue] = useState("");

  if (task.options.length === 0) {
    return (
      <form
        className="flex items-stretch gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (value) onAnswer(value);
        }}
      >
        <input
          aria-label="Twoja odpowiedź" inputMode="numeric" autoComplete="off" autoFocus maxLength={6} disabled={disabled}
          value={chosen ?? value} onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
          className={`w-full min-w-0 rounded-2xl border border-white/15 bg-slate-950/60 px-5 py-4 text-center text-2xl font-extrabold text-white disabled:opacity-70 ${FOCUS}`}
        />
        {task.unit && <span className="self-center text-lg font-bold text-slate-300">{task.unit}</span>}
        <Button type="submit" disabled={disabled || !value}>Sprawdź</Button>
      </form>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {task.options.map((option, index) => {
        const isCorrect = correctId === option.id;
        const isChosen = chosen === option.id;
        const look = isCorrect
          ? "border-emerald-400 bg-emerald-500/20"
          : isChosen
            ? correctId ? "border-rose-400 bg-rose-500/20" : "border-pink-400 bg-pink-500/20"
            : "border-white/15 bg-white/5";
        return (
          <button
            key={option.id} type="button" disabled={disabled} aria-pressed={isChosen} onClick={() => onAnswer(option.id)}
            className={`flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left text-lg font-bold text-white transition enabled:hover:border-pink-400/60 enabled:hover:bg-white/10 ${look} ${FOCUS}`}
          >
            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sm text-slate-300">
              {isCorrect ? "✓" : isChosen && correctId ? "✗" : "ABCDEFGH"[index]}
            </span>
            <MathText>{option.text}</MathText>
          </button>
        );
      })}
    </div>
  );
}
