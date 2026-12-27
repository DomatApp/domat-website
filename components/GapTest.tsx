"use client";

import React, { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/school/buttonClass";
import { MathText } from "@/components/school/MathText";
import { TaskAnswer } from "@/components/school/TaskAnswer";
import { Bar, Button, Card, Notice } from "@/components/school/ui";
import { GRADES, gradeName } from "@/lib/school/curriculum";
import { plural } from "@/lib/school/format";
import type { TaskView } from "@/lib/school/types";

interface Gap {
  name: string;
  grade: number;
  /** Umiejętności, które też nie wyszły, a opierają się na tej. */
  effects: string[];
}

interface TestState {
  id: string;
  grade: number;
  number: number;
  total: number;
  task: TaskView | null;
  result: { correct: number; gaps: Gap[]; known: string[] } | null;
}

const APP_URL = "https://app.do-mat.pl/";

/** Test bez konta: wybór klasy, zadania i braki. Odpowiedzi ocenia serwer. */
export function GapTest({ apiUrl }: { apiUrl: string }) {
  const [test, setTest] = useState<TestState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Nowe zadanie zastępuje poprzednie bez zmiany strony, więc czytnik ekranu musi do niego trafić.
  useEffect(() => {
    if (test && !(document.activeElement instanceof HTMLInputElement)) heading.current?.focus();
  }, [test]);

  async function send(path: string, body: object) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/api/gap-test${path}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (response.status === 404 && path) {
        setTest(null);
        setError("Ten test już wygasł. Zacznij od nowa.");
      } else if (!response.ok) {
        setError(response.status === 429 ? "Za dużo prób naraz. Odczekaj minutę i spróbuj ponownie." : "Serwer nie odpowiada. Spróbuj ponownie za chwilę.");
      } else {
        setTest(await response.json());
      }
    } catch {
      setError("Brak połączenia. Sprawdź internet i spróbuj ponownie.");
    } finally {
      setChosen(null);
      setBusy(false);
    }
  }

  const answer = (value: string | null) => {
    if (busy || !test) return;
    setChosen(value);
    void send(`/${test.id}/answers`, { number: test.number, answer: value });
  };

  const problem = error && <Notice tone="error" className="mt-5">{error}</Notice>;

  if (!test) {
    return (
      <Card className="text-center">
        <h1 className="text-3xl font-extrabold text-white">Sprawdź swoje braki</h1>
        <p className="mt-3 text-slate-300">
          10 krótkich zadań z matematyki, bez konta i bez limitu czasu. Na końcu zobaczysz, od czego zacząć powtórkę.
        </p>
        <h2 className="mt-8 text-lg font-bold text-white">W której klasie jesteś?</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {GRADES.map((grade) => (
            <Button key={grade} look="secondary" className="text-base" disabled={busy} onClick={() => void send("", { grade })}>
              {gradeName(grade)}
            </Button>
          ))}
        </div>
        {problem}
      </Card>
    );
  }

  if (test.task) {
    return (
      <>
        <p className="mb-2 text-sm font-bold text-slate-300">Zadanie {test.number} z {test.total}</p>
        <Bar value={((test.number - 1) / test.total) * 100} label="Postęp testu" />
        <Card className="mt-6">
          <h1 ref={heading} tabIndex={-1} className="text-xl font-bold leading-relaxed text-white focus:outline-none">
            <MathText>{test.task.question}</MathText>
          </h1>
          <div className="mt-6">
            <TaskAnswer key={test.number} task={test.task} disabled={busy} chosen={chosen} submitLabel="Dalej" onAnswer={answer} />
          </div>
          <div className="mt-5 text-center">
            <Button look="quiet" disabled={busy} onClick={() => answer(null)}>Nie wiem</Button>
          </div>
          {problem}
        </Card>
      </>
    );
  }

  return <Result test={test} heading={heading} onRestart={() => setTest(null)} />;
}

function Result({
  test, heading, onRestart,
}: { test: TestState; heading: React.RefObject<HTMLHeadingElement>; onRestart: () => void }) {
  const { correct, gaps, known } = test.result!;
  return (
    <>
      <Card>
        <p className="text-sm font-bold text-pink-300">{gradeName(test.grade)} · dobre odpowiedzi: {correct} z {test.total}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-extrabold text-white focus:outline-none">
          {gaps.length === 0 ? "Nie widać braków" : `Do powtórki: ${plural(gaps.length, "umiejętność", "umiejętności", "umiejętności")}`}
        </h1>
        {gaps.length === 0 ? (
          <p className="mt-3 text-slate-300">Podstawy, które sprawdził test, są w porządku. W aplikacji możesz przejść do trudniejszych zadań.</p>
        ) : (
          <ol className="mt-5 space-y-3">
            {gaps.map((gap, index) => (
              <li key={gap.name} className="flex gap-4 rounded-2xl border border-pink-500/30 bg-pink-500/10 p-4">
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-500/20 text-sm font-extrabold text-pink-300">{index + 1}</span>
                <div>
                  <p className="font-bold text-white first-letter:uppercase">{gap.name}</p>
                  <p className="mt-0.5 text-sm text-slate-300">Materiał z klasy {gap.grade}</p>
                  {gap.effects.length > 0 && <p className="mt-1 text-sm text-slate-300">Opierają się na tym też: {gap.effects.join(", ")}.</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
        {known.length > 0 && <p className="mt-5 text-sm leading-relaxed text-slate-300"><b className="text-emerald-300">To już umiesz:</b> {known.join(", ")}.</p>}
        <p className="mt-5 text-xs leading-relaxed text-slate-400">To szybki test, po jednym zadaniu na umiejętność, więc pojedyncza pomyłka też może tu trafić. Aplikacja sprawdzi to dokładniej.</p>
      </Card>

      <Card className="mt-6 text-center">
        <h2 className="text-xl font-extrabold text-white">{gaps.length === 0 ? "Idź dalej w aplikacji" : "Nadrób to w aplikacji"}</h2>
        <p className="mt-2 text-slate-300">Załóż konto, a DoMat zacznie od wyniku tego testu i dobierze do niego zadania.</p>
        <a href={`${APP_URL}?test=${test.id}&poziom=${test.grade}`} className={`${buttonClass()} mt-5 w-full text-base sm:w-auto`}>Załóż konto i kontynuuj</a>
        <p className="mt-3 text-xs text-slate-400">Wynik czeka na konto 2 dni, potem go usuwamy. Jeśli nie masz 16 lat, konto załóż za zgodą rodzica.</p>
        <Button look="quiet" small className="mt-3" onClick={onRestart}>Zrób test jeszcze raz</Button>
      </Card>
    </>
  );
}
