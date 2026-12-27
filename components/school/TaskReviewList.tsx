import React from "react";
import type { TaskReview } from "@/lib/school/types";
import { MathText } from "./MathText";

/** Zadania po podejściu: odpowiedź, wynik i rozwiązanie. Widzi je nauczyciel. */
export function TaskReviewList({ tasks }: { tasks: TaskReview[] }) {
  return (
    <ol className="space-y-3">
      {tasks.map((task, index) => (
        <li key={index} className={`rounded-2xl border p-4 text-sm ${task.correct ? "border-emerald-500/30 bg-emerald-500/5" : "border-rose-500/30 bg-rose-500/5"}`}>
          <p className="font-semibold text-white"><span className="text-slate-400">{index + 1}.</span> <MathText>{task.question}</MathText></p>
          <p className="mt-2 text-slate-300">
            <span className={task.correct ? "text-emerald-300" : "text-rose-300"}>{task.correct ? "✓ Dobrze" : "✗ Źle"}</span>
            {" · "}
            {task.given === null ? "bez odpowiedzi" : <>odpowiedź: <MathText>{task.given}</MathText></>}
            {!task.correct && <> · poprawnie: <b className="text-white"><MathText>{task.answerText}</MathText></b></>}
          </p>
          {task.hasDrawing && <p className="mt-2 text-xs text-slate-400">Zadanie miało rysunek, który uczeń widział w aplikacji.</p>}
          {!task.correct && task.explanation && (
            <p className="mt-2 border-l-2 border-white/15 pl-3 text-slate-400"><MathText>{task.explanation}</MathText></p>
          )}
        </li>
      ))}
    </ol>
  );
}
