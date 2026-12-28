"use client";

import React, { useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { plural } from "@/lib/school/format";
import { useLive } from "@/lib/school/live";
import type { LiveState } from "@/lib/school/types";
import { buttonClass } from "./buttonClass";
import { LiveClock, Ranking, Reconnecting } from "./LiveParts";
import { MathText } from "./MathText";
import { Shell } from "./Shell";
import { Button, Card, Confirm, Loading, Notice } from "./ui";

/** Ekran nauczyciela, pokazywany klasie na tablicy: dlatego nie ma na nim odpowiedzi przed końcem pytania. */
export function LiveTeacher({ code, classCode }: { code: string; classCode?: string }) {
  const { state, connected, error, send, restart } = useLive(code);
  const [ending, setEnding] = useState(false);
  return (
    <Shell home="/szkola/panel" title={state?.department}>
      {error ? (
        <Card className="mx-auto max-w-xl">
          <Notice tone="error">{error}</Notice>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={restart}>Połącz ponownie</Button>
            <Link href="/szkola/panel" className={buttonClass("secondary")}>Moje klasy</Link>
          </div>
        </Card>
      ) : !state ? (
        <Loading />
      ) : (
        <>
          {!connected && state.phase !== "finished" && <Reconnecting />}
          <Board state={state} classCode={classCode} connected={connected} next={() => send({ type: "next", question: state.question })} />
          {state.phase !== "finished" && (
            <div className="mt-10 border-t border-white/10 pt-5">
              <Button small look="quiet" disabled={!connected} onClick={() => setEnding(true)}>Zakończ quiz</Button>
            </div>
          )}
        </>
      )}
      {ending && state?.phase !== "finished" && (
        <Confirm
          title="Zakończyć quiz?" action="Zakończ quiz" onClose={() => setEnding(false)}
          onConfirm={async () => {
            send({ type: "end" });
            setEnding(false);
          }}
        >
          Wszyscy zobaczą ranking końcowy. Do tego pokoju nie da się wrócić.
        </Confirm>
      )}
    </Shell>
  );
}

/** Adres, który uczeń otwiera aparatem telefonu. Aplikacja prosi o alias i PIN, jeśli trzeba, i wchodzi do pokoju. */
const joinLink = (quiz: string, klasa?: string) => `https://app.do-mat.pl/?${new URLSearchParams({ quiz, ...(klasa && { klasa }) })}`;

function Board({
  state, classCode, connected, next,
}: { state: LiveState; classCode?: string; connected: boolean; next: () => void }) {
  if (state.phase === "lobby") {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="text-center">
          <p className="text-lg font-bold text-white">Zeskanuj kod aparatem telefonu</p>
          <div className="mx-auto mt-4 w-full max-w-72 rounded-2xl bg-white p-1">
            <QRCodeSVG value={joinLink(state.code, classCode)} title="Kod QR do quizu" marginSize={4} className="h-auto w-full" />
          </div>
          <p className="mt-5 text-slate-300">albo na <b className="text-white">app.do-mat.pl</b> wybierz „Dołącz do quizu na żywo” i wpisz</p>
          <p className="mt-4 bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text font-mono text-6xl font-extrabold tracking-widest text-transparent sm:text-7xl">{state.code}</p>
          <p className="mt-4 text-sm text-slate-400">{plural(state.questionCount, "pytanie", "pytania", "pytań")}, po {state.seconds} s na odpowiedź</p>
          <Button className="mt-6 w-full" disabled={!connected || state.players === 0} onClick={next}>
            {state.players === 0 ? "Czekamy na uczniów" : "Zaczynamy"}
          </Button>
        </Card>
        <Card>
          <h1 className="text-xl font-extrabold text-white">W pokoju: {state.players}</h1>
          <ul aria-live="polite" className="mt-4 flex flex-wrap gap-2">
            {state.ranking.map((player) => (
              <li key={player.alias} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-white">{player.alias}</li>
            ))}
          </ul>
          {state.players === 0 && <p className="text-sm text-slate-400">Aliasy pojawią się tutaj, gdy uczniowie dołączą.</p>}
        </Card>
      </div>
    );
  }

  if (state.phase === "finished") {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="text-center text-4xl font-extrabold text-white">Ranking końcowy</h1>
        <p className="mb-8 mt-2 text-center text-slate-300">{state.department}</p>
        <Ranking rows={state.ranking} />
        {state.ranking.length === 0 && <p className="text-center text-sm text-slate-400">Nikt nie dołączył do quizu.</p>}
        <div className="mt-8 text-center">
          <Link href="/szkola/panel" className={buttonClass()}>Moje klasy</Link>
          <p className="mt-4 text-xs text-slate-400">Ten ranking nie jest zapisywany. Zniknie po zamknięciu strony.</p>
        </div>
      </div>
    );
  }

  const { solution } = state;
  const last = state.question === state.questionCount;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-bold text-slate-300">Pytanie {state.question} z {state.questionCount} · odpowiedzi: {state.answered} z {state.players}</p>
        <Button disabled={!connected} onClick={next}>{!solution ? "Zakończ pytanie" : last ? "Ranking końcowy" : "Następne pytanie"}</Button>
      </div>
      {!solution && <div className="mt-4"><LiveClock state={state} /></div>}

      <div className={`mt-6 grid items-start gap-6 ${solution ? "lg:grid-cols-[3fr_2fr]" : ""}`}>
        <Card>
          <h1 className="text-2xl font-extrabold leading-relaxed text-white sm:text-3xl"><MathText>{state.task!.question}</MathText></h1>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {state.task!.options.map((option, index) => {
              const correct = solution?.answer === option.id;
              return (
                <li key={option.id} className={`flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-xl font-bold text-white ${correct ? "border-emerald-400 bg-emerald-500/20" : "border-white/15 bg-white/5"} ${solution && !correct ? "opacity-60" : ""}`}>
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-base text-slate-300">{correct ? "✓" : "ABCDEFGH"[index]}</span>
                  <span className="flex-1"><MathText>{option.text}</MathText></span>
                  {solution && <span className="text-sm text-slate-300">{plural(solution.counts[option.id] ?? 0, "osoba", "osoby", "osób")}</span>}
                </li>
              );
            })}
          </ul>
          {state.task!.options.length === 0 && !solution && <p className="mt-6 text-slate-400">Uczniowie wpisują wynik u siebie{state.task!.unit ? ` (${state.task!.unit})` : ""}.</p>}
          {solution && (
            <Notice tone="success" className="mt-6">
              <p className="text-lg font-extrabold">Odpowiedź: <MathText>{solution.answerText}</MathText></p>
              <p className="mt-1">Dobrze: {solution.correctCount} z {state.players}</p>
              {solution.explanation && <p className="mt-2 text-slate-300"><MathText>{solution.explanation}</MathText></p>}
            </Notice>
          )}
        </Card>
        {solution && (
          <div>
            <h2 className="mb-3 text-lg font-extrabold text-white">Ranking</h2>
            <Ranking rows={state.ranking.slice(0, 10)} />
          </div>
        )}
      </div>
    </>
  );
}
