"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { plural } from "@/lib/school/format";
import { useLive } from "@/lib/school/live";
import type { LiveState } from "@/lib/school/types";
import { buttonClass } from "./buttonClass";
import { LiveClock, Ranking, Reconnecting } from "./LiveParts";
import { MathText } from "./MathText";
import { Shell } from "./Shell";
import { TaskAnswer } from "./TaskAnswer";
import { Button, Card, Loading, Notice } from "./ui";

export function LiveStudent({ code }: { code: string }) {
  const { state, connected, error, send, restart } = useLive(code);
  return (
    <Shell home="/szkola/zadania" student narrow title={state?.department} who={state?.you?.alias}>
      {error ? (
        <Card>
          <Notice tone="error">{error}</Notice>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={restart}>Dołącz ponownie</Button>
            <Link href="/szkola/zadania" className={buttonClass("secondary")}>Moje zadania</Link>
          </div>
        </Card>
      ) : !state?.you ? (
        <Loading />
      ) : (
        <>
          {!connected && state.phase !== "finished" && <Reconnecting />}
          <Stage state={state} you={state.you} connected={connected} send={send} />
        </>
      )}
    </Shell>
  );
}

function Stage({
  state, you, connected, send,
}: { state: LiveState; you: NonNullable<LiveState["you"]>; connected: boolean; send: (message: object) => boolean }) {
  // Wybór od razu na ekranie; serwer potwierdza go w następnym stanie.
  const [picked, setPicked] = useState<{ question: number; value: string } | null>(null);
  const mine = picked?.question === state.question ? picked.value : null;

  // Odpowiedź wysłana tuż przed zerwaniem mogła nie dojść: po powrocie można odpowiedzieć jeszcze raz.
  useEffect(() => {
    if (!connected) setPicked(null);
  }, [connected]);

  if (state.phase === "lobby") {
    return (
      <Card className="text-center">
        <p className="text-sm font-bold text-pink-300">Pokój {state.code}</p>
        <h1 className="mt-3 text-3xl font-extrabold text-white">Jesteś w grze, {you.alias}!</h1>
        <p className="mt-3 text-slate-300">Czekamy na start. W pokoju: {plural(state.players, "osoba", "osoby", "osób")}.</p>
      </Card>
    );
  }

  if (state.phase === "question") {
    const answered = you.hasAnswered || mine !== null;
    return (
      <>
        <p className="mb-3 text-sm font-bold text-slate-300">Pytanie {state.question} z {state.questionCount}</p>
        <LiveClock state={state} />
        <Card className="mt-6">
          <p className="text-xl font-bold leading-relaxed text-white"><MathText>{state.task!.question}</MathText></p>
          <div className="mt-6">
            <TaskAnswer
              key={state.question} task={state.task!} disabled={answered || !connected} chosen={mine}
              onAnswer={(value) => {
                if (send({ type: "answer", question: state.question, value })) setPicked({ question: state.question, value });
              }}
            />
          </div>
          {answered && <p role="status" className="mt-5 text-center text-sm font-semibold text-slate-300">Odpowiedź zapisana. Czekamy na innych ({state.answered} z {state.players}).</p>}
        </Card>
      </>
    );
  }

  if (state.phase === "summary") {
    const solution = state.solution!;
    return (
      <>
        <Card className="text-center">
          <p className={`text-3xl font-extrabold ${you.correct ? "text-emerald-300" : "text-rose-300"}`}>
            {you.correct ? `Dobrze! +${you.gained}` : solution.given === null ? "Bez odpowiedzi" : "Tym razem nie"}
          </p>
          {!you.correct && <p className="mt-3 text-slate-200">Poprawna odpowiedź: <b><MathText>{solution.answerText}</MathText></b></p>}
          <p className="mt-3 text-sm text-slate-300">Miejsce {you.place} z {state.players} · {you.points} pkt</p>
        </Card>
        {!you.correct && solution.explanation && <Notice className="mt-5"><MathText>{solution.explanation}</MathText></Notice>}
        <h2 className="mb-3 mt-8 text-lg font-extrabold text-white">Ranking</h2>
        <Ranking rows={state.ranking} highlight={you.alias} />
      </>
    );
  }

  return (
    <>
      <Card className="text-center">
        <p className="text-sm font-bold text-pink-300">Koniec quizu</p>
        <h1 className="mt-2 bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-5xl font-extrabold text-transparent">{you.place}. miejsce</h1>
        <p className="mt-3 text-slate-300">{you.points} pkt · {plural(you.correctAnswers, "dobra odpowiedź", "dobre odpowiedzi", "dobrych odpowiedzi")} z {state.question}</p>
        <Link href="/szkola/zadania" className={`${buttonClass()} mt-6`}>Moje zadania</Link>
      </Card>
      <h2 className="mb-3 mt-8 text-lg font-extrabold text-white">Najlepsza piątka</h2>
      <Ranking rows={state.ranking} highlight={you.alias} />
    </>
  );
}
