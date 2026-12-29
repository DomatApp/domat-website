"use client";

import React, { useEffect, useRef, useState } from "react";
import { DoMatLogo } from "@/components/DoMatLogo";
import { FOCUS } from "@/components/school/buttonClass";
import { MathText } from "@/components/school/MathText";
import { TaskAnswer } from "@/components/school/TaskAnswer";
import { Button, Notice } from "@/components/school/ui";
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
  result: {
    correct: number;
    /** Dziedziny matematyki, z których były zadania. */
    areas: { name: string; correct: number; total: number }[];
    gaps: Gap[];
    known: string[];
  } | null;
}

const APP_URL = "https://app.do-mat.pl/";

/** Co mówi pączek przy zadaniach, po kolei. Test nie zdradza, czy odpowiedź była dobra. */
const LINES = [
  "Zaczynamy! Nie ma limitu czasu.",
  "Nie zgaduj. „Nie wiem” też dużo mi mówi.",
  "Weź kartkę, jeśli wolisz liczyć na papierze.",
  "Szukam przyczyny, a nie samych błędów.",
  "Jeszcze chwila i wszystko wiem!",
];

/** Test bez konta: wybór klasy, zadania i braki. Odpowiedzi ocenia serwer. */
export function GapTest({ apiUrl, titleTag: Title = "h2" }: { apiUrl: string; titleTag?: "h1" | "h2" }) {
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
      <div className="domat-frame px-5 pb-7 pt-6 text-center sm:px-8">
        <Donut size="mx-auto h-24 w-24 sm:h-32 sm:w-32" look={busy ? [0, -7] : [0, 5]} />
        <p className="mt-3 text-sm font-bold text-pink-300">Ja mam jedną dziurę. A Ty?</p>
        <Title className="mt-1 text-3xl font-extrabold text-white">Sprawdź swoją wiedzę</Title>
        <p className="mt-2 text-slate-300">5 krótkich zadań z matematyki, bez konta. Od razu zobaczysz, od czego zacząć powtórkę.</p>
        <p id="gap-test-grade" className="mt-6 text-lg font-bold text-white">W której klasie jesteś?</p>
        <div role="group" aria-labelledby="gap-test-grade" className="mt-3 flex justify-center gap-2 sm:gap-3">
          {GRADES.map((grade) => (
            <button
              key={grade} type="button" aria-label={gradeName(grade)} disabled={busy} onClick={() => void send("", { grade })}
              className={`h-16 min-w-0 max-w-20 flex-1 rounded-2xl border-2 border-fuchsia-500/50 bg-[#1A2036] text-2xl font-extrabold text-white transition enabled:hover:border-fuchsia-400 enabled:hover:bg-fuchsia-500/25 disabled:opacity-50 ${FOCUS}`}
            >
              {grade}
            </button>
          ))}
        </div>
        {problem}
      </div>
    );
  }

  if (test.task) {
    return (
      <div className="domat-frame px-5 pb-6 pt-5 sm:px-8">
        <div className="flex items-center gap-4">
          <div
            role="progressbar" aria-label="Postęp testu" aria-valuenow={test.number - 1} aria-valuemin={0} aria-valuemax={test.total}
            className="h-3 flex-1 overflow-hidden rounded-full bg-white/15"
          >
            <div className="h-full rounded-full bg-fuchsia-500 transition-[width] duration-500" style={{ width: `${((test.number - 1) / test.total) * 100}%` }} />
          </div>
          <p className="font-extrabold text-white"><span className="sr-only">Zadanie </span>{test.number}/{test.total}</p>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <Donut size="h-16 w-16 shrink-0" look={busy ? [0, -7] : [6, 5]} />
          <p className="rounded-2xl rounded-bl-none bg-[#241C3F] px-4 py-2.5 text-sm font-semibold text-slate-100">
            {LINES[Math.floor(((test.number - 1) / test.total) * LINES.length)]}
          </p>
        </div>
        <Title ref={heading} tabIndex={-1} className="mt-5 scroll-mt-28 text-xl font-bold leading-relaxed text-white focus:outline-none">
          <MathText>{test.task.question}</MathText>
        </Title>
        <div className="mt-5">
          <TaskAnswer key={test.number} task={test.task} disabled={busy} chosen={chosen} submitLabel="Dalej" onAnswer={answer} />
        </div>
        <Button look="quiet" className="mt-4 w-full" disabled={busy} onClick={() => answer(null)}>Nie wiem</Button>
        {problem}
      </div>
    );
  }

  return <Result test={test} heading={heading} titleTag={Title} onRestart={() => setTest(null)} />;
}

function Donut({ size, look }: { size: string; look: [number, number] }) {
  return <div aria-hidden="true" className={`domat-bob ${size}`}><DoMatLogo variant="icon" className="h-full w-full" look={look} /></div>;
}

/** Kółko wokół pączka: jaka część odpowiedzi była dobra. */
function Ring({ value }: { value: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="h-full w-full -rotate-90" fill="none" strokeWidth="7">
      <defs>
        <linearGradient id="gap-test-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff2a85" /><stop offset=".35" stopColor="#d946ef" /><stop offset=".7" stopColor="#6366f1" /><stop offset="1" stopColor="#00d2ff" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="#fff" strokeOpacity=".15" />
      {value > 0 && <circle cx="50" cy="50" r="46" stroke="url(#gap-test-ring)" strokeLinecap="round" pathLength="100" strokeDasharray={`${value * 100} 100`} className="domat-draw" />}
    </svg>
  );
}

function Result({
  test, heading, titleTag: Title, onRestart,
}: { test: TestState; heading: React.RefObject<HTMLHeadingElement>; titleTag: "h1" | "h2"; onRestart: () => void }) {
  const { correct, areas, gaps, known } = test.result!;
  return (
    <div className="domat-frame px-5 pb-7 pt-6 sm:px-8">
      <div className="text-center">
        <div className="relative mx-auto h-44 w-44">
          <Ring value={correct / test.total} />
          <Donut size="absolute inset-9" look={[0, 7]} />
        </div>
        <p className="mt-3 text-2xl font-extrabold text-white">{correct} z {test.total}</p>
        <p className="text-sm text-slate-300">dobrych odpowiedzi, {gradeName(test.grade).toLowerCase()}</p>
        <Title ref={heading} tabIndex={-1} className="mt-5 scroll-mt-80 text-3xl font-extrabold text-white focus:outline-none">
          Twoja diagnoza
        </Title>
        <p className="mt-1 text-sm font-bold text-pink-300">
          {gaps.length === 0
            ? "Jedyna dziura, jaką widzę, to moja."
            : `Mam ${gaps.length === 1 ? "ją" : "je"}! ${plural(gaps.length, "dziura", "dziury", "dziur")} do załatania.`}
        </p>
      </div>

      <ul className="mt-5 space-y-4 rounded-3xl bg-[#1A2036] p-5">
        {areas.map((area) => (
          <li key={area.name}>
            <div className="flex items-baseline justify-between gap-3 font-bold text-white">
              <span>{area.name}</span>
              <span className="shrink-0 text-sm text-slate-300">{area.correct} z {area.total}</span>
            </div>
            <div aria-hidden="true" className="mt-2 h-3 overflow-hidden rounded-full bg-white/15">
              <div className="domat-button domat-grow h-full rounded-full" style={{ width: `${(area.correct / area.total) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>

      {gaps.length === 0 ? (
        <p className="mt-4 text-center text-slate-300">{test.total} zadań to szybkie sprawdzenie. Aplikacja poszuka dokładniej i da Ci trudniejsze zadania.</p>
      ) : (
        <>
          <p className="mt-7 text-center text-xl font-extrabold text-white">Od tego zacznij</p>
          <p className="mt-1 text-center text-sm text-slate-300">To wskazówka po jednym zadaniu na umiejętność. Aplikacja sprawdzi ją dokładniej.</p>
          <ol className="mt-3 divide-y divide-white/10 overflow-hidden rounded-3xl bg-[#241C3F]">
            {gaps.map((gap, index) => (
              <li key={gap.name} className="flex gap-4 p-4">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fuchsia-600 font-extrabold text-white">{index + 1}</span>
                <div>
                  <p className="font-bold text-white first-letter:uppercase">{gap.name}</p>
                  <p className="mt-0.5 text-sm text-slate-300">Materiał z klasy {gap.grade}</p>
                  {gap.effects.length > 0 && <p className="mt-1 text-sm text-slate-300">Opierają się na tym też: {gap.effects.join(", ")}.</p>}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
      {known.length > 0 && <p className="mt-5 text-sm leading-relaxed text-slate-300"><b className="text-emerald-300">Tu poszło Ci dobrze:</b> {known.join(", ")}.</p>}
      <a
        href={`${APP_URL}?test=${test.id}&poziom=${test.grade}`}
        className={`domat-button domat-pulse mt-6 flex items-center justify-center rounded-2xl px-5 py-4 text-center text-lg font-extrabold text-white transition hover:opacity-90 ${FOCUS}`}
      >
        Załóż konto i kontynuuj
      </a>
      <p className="mt-3 text-center text-sm text-slate-300">DoMat zacznie od wyniku tego testu i dobierze do niego zadania.</p>
      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        Wynik czeka na konto 2 dni, potem go usuwamy. Jeśli nie masz 16 lat, konto załóż za zgodą rodzica.
      </p>
      <Button look="quiet" small className="mt-3 w-full" onClick={onRestart}>Zrób test jeszcze raz</Button>
    </div>
  );
}
