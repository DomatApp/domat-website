"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api, messageOf } from "@/lib/school/api";
import { formatClock, formatDuration } from "@/lib/school/format";
import type { AnswerView, AttemptView } from "@/lib/school/types";
import { buttonClass } from "./buttonClass";
import { MathText } from "./MathText";
import { Shell } from "./Shell";
import { TaskAnswer } from "./TaskAnswer";
import { TaskReviewList } from "./TaskReviewList";
import { Bar, Button, Card, Loading, Notice } from "./ui";

/** Tyle API dolicza po czasie na wolną sieć (AssignmentAttempt.Grace); dopiero potem zamyka podejście. */
const GRACE_MS = 4000;

export function AttemptScreen({ assignmentId }: { assignmentId: string }) {
  const [attempt, setAttempt] = useState<AttemptView | null>(null);
  const [answered, setAnswered] = useState<{ given: string; result: AnswerView } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const receivedAt = useRef(0);
  const started = useRef(false);

  const show = useCallback((next: AttemptView) => {
    receivedAt.current = performance.now();
    setAttempt(next);
  }, []);

  const start = useCallback(async () => {
    setProblem(null);
    setAnswered(null);
    setAttempt(null);
    try {
      show(await api<AttemptView>("POST", `school/student/assignments/${encodeURIComponent(assignmentId)}/attempts`));
    } catch (failure) {
      setProblem(messageOf(failure));
    }
  }, [assignmentId, show]);

  useEffect(() => {
    // React w trybie deweloperskim uruchamia efekt dwa razy, a drugie podejście byłoby zbędne.
    if (started.current) return;
    started.current = true;
    void start();
  }, [start]);

  const attemptId = attempt?.id;
  const reload = useCallback(async () => {
    if (!attemptId) return;
    try {
      show(await api<AttemptView>("GET", `school/student/attempts/${attemptId}`));
      setAnswered(null);
      setProblem(null);
    } catch (failure) {
      setProblem(messageOf(failure));
    }
  }, [attemptId, show]);

  const answer = async (value: string) => {
    if (!attempt || busy) return;
    setBusy(true);
    setProblem(null);
    try {
      const result = await api<AnswerView>("POST", `school/student/attempts/${attempt.id}/answer`, { index: attempt.answered, value });
      receivedAt.current = performance.now();
      if (result.correct === null) setAttempt(result.attempt);
      else setAnswered({ given: value, result });
    } catch (failure) {
      setProblem(messageOf(failure));
    } finally {
      setBusy(false);
    }
  };

  if (!attempt) return <Shell home="/szkola/zadania" student narrow><Loading error={problem} retry={start} /></Shell>;
  if (attempt.isFinished) return <Summary attempt={attempt} onRetry={start} />;

  // Czas po odpowiedzi liczy się już od jej wyniku.
  const clock = answered?.result.attempt ?? attempt;
  const correctId = answered && attempt.task!.options.length > 0
    ? answered.result.correct ? answered.given : attempt.task!.options.find((option) => option.text === answered.result.answerText)?.id ?? ""
    : undefined;

  return (
    <Shell home="/szkola/zadania" student narrow title={attempt.department}>
      <div className="flex items-center justify-between gap-4 text-sm font-bold text-slate-300">
        <span>Pytanie {attempt.answered + 1} z {attempt.total}</span>
        <Clock key={`${clock.id}-${clock.answered}`} attempt={clock} receivedAt={receivedAt.current} stopped={clock.isFinished} onEnd={reload} />
      </div>
      <Bar className="mt-3" value={(100 * attempt.answered) / attempt.total} label="Postęp" />

      <Card className="mt-6">
        <p className="text-xl font-bold leading-relaxed text-white"><MathText>{attempt.task!.question}</MathText></p>
        <div className="mt-6">
          <TaskAnswer key={attempt.answered} task={attempt.task!} disabled={busy || answered !== null} chosen={answered?.given} correctId={correctId} onAnswer={answer} />
        </div>

        {problem && (
          <Notice tone="error" className="mt-5">
            <p>{problem}</p>
            <Button small look="secondary" className="mt-3" onClick={reload}>Odśwież zadanie</Button>
          </Notice>
        )}

        <div aria-live="polite">
          {answered && (
            <Notice tone={answered.result.correct ? "success" : "error"} className="mt-5">
              <p className="text-base font-extrabold">{answered.result.correct ? "Dobrze!" : "Tym razem nie."}</p>
              {!answered.result.correct && (
                <div className="mt-1 space-y-2 text-slate-200">
                  <p>Poprawna odpowiedź: <b><MathText>{answered.result.answerText ?? ""}</MathText></b></p>
                  {answered.result.explanation && <p className="text-slate-300"><MathText>{answered.result.explanation}</MathText></p>}
                </div>
              )}
            </Notice>
          )}
        </div>
        {answered && (
          <Button
            autoFocus className="mt-5 w-full"
            onClick={() => {
              setAttempt(answered.result.attempt);
              setAnswered(null);
              // Na telefonie przycisk jest na dole, a nowe pytanie i wynik zaczynają się od góry.
              window.scrollTo(0, 0);
            }}
          >
            {answered.result.attempt.isFinished ? "Zobacz wynik" : "Następne pytanie"}
          </Button>
        )}
      </Card>
    </Shell>
  );
}

/** Zegar podejścia: odlicza do końca albo, bez limitu, pokazuje czas od początku. */
function Clock({
  attempt, receivedAt, stopped, onEnd,
}: { attempt: AttemptView; receivedAt: number; stopped: boolean; onEnd: () => void }) {
  const [passed, setPassed] = useState(0);
  const end = useRef(onEnd);
  end.current = onEnd;
  const limited = attempt.secondsLeft !== null;

  useEffect(() => {
    if (stopped) return;
    const timer = setInterval(() => setPassed((performance.now() - receivedAt) / 1000), 250);
    const finish = attempt.secondsLeft === null
      ? undefined
      : setTimeout(() => end.current(), attempt.secondsLeft * 1000 - (performance.now() - receivedAt) + GRACE_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(finish);
    };
  }, [attempt, receivedAt, stopped]);

  const seconds = Math.floor(limited ? Math.max(0, attempt.secondsLeft! - passed) : attempt.elapsedSeconds + passed);
  if (limited && seconds === 0 && !stopped) return <span role="status" className="text-rose-300">Czas minął, zapisuję wynik…</span>;
  return (
    <span role="timer" className={`tabular-nums ${limited && seconds <= 30 ? "text-rose-300" : "text-white"}`}>
      {limited ? "Zostało " : "Czas "}{formatClock(seconds)}
    </span>
  );
}

function Summary({ attempt, onRetry }: { attempt: AttemptView; onRetry: () => void }) {
  const percent = Math.round((100 * attempt.correct) / attempt.total);
  return (
    <Shell home="/szkola/zadania" student narrow title={attempt.department}>
      <Card className="text-center">
        <p className="text-sm font-bold text-pink-300">{attempt.department}</p>
        <h1 className="mt-2 bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-6xl font-extrabold text-transparent">{percent}%</h1>
        <p className="mt-3 text-slate-300">{attempt.correct} z {attempt.total} dobrze · {formatDuration(attempt.elapsedSeconds)}</p>
        {attempt.answered < attempt.total && <p className="mt-2 text-sm text-amber-200">Czas minął przed ostatnim pytaniem.</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={onRetry}>Spróbuj ponownie</Button>
          <Link href="/szkola/zadania" className={buttonClass("secondary")}>Moje zadania</Link>
        </div>
      </Card>
      <h2 className="mb-4 mt-8 text-lg font-extrabold text-white">Twoje odpowiedzi</h2>
      <TaskReviewList tasks={attempt.review ?? []} />
    </Shell>
  );
}
