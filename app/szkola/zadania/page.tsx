"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { buttonClass } from "@/components/school/buttonClass";
import { Shell } from "@/components/school/Shell";
import { Button, Card, Field, Loading, Pill } from "@/components/school/ui";
import { useApi } from "@/lib/school/api";
import { plural } from "@/lib/school/format";
import type { StudentAssignment, StudentHome } from "@/lib/school/types";

/** Uczeń uczy się w aplikacji, bo tam zadania dobiera algorytm. Adres podpowiada kod klasy i alias, PIN wpisuje sam. */
const appLink = (home: StudentHome) => `https://app.do-mat.pl/?${new URLSearchParams({ klasa: home.classCode, alias: home.alias })}`;

export default function StudentHomePage() {
  const router = useRouter();
  const { data, error, reload } = useApi<StudentHome>("school/student/assignments");
  const [code, setCode] = useState("");
  const todo = data?.assignments.filter((item) => item.status !== "done") ?? [];
  const done = data?.assignments.filter((item) => item.status === "done") ?? [];

  return (
    <Shell home="/szkola/zadania" student title={data?.className} who={data?.alias}>
      {!data ? (
        <Loading error={error} retry={reload} />
      ) : (
        <>
          <h1 className="text-3xl font-extrabold text-white">Cześć, {data.alias}!</h1>
          <Card className="mt-6">
            <form
              className="flex flex-col gap-4 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                router.push(`/szkola/gra/${code}`);
              }}
            >
              <Field className="flex-1" label="Quiz na żywo: kod z tablicy" inputMode="numeric" pattern="\d{6}" title="6 cyfr" maxLength={6} placeholder="6 cyfr" autoComplete="off" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
              <Button type="submit">Dołącz</Button>
            </form>
          </Card>
          <Card className="mt-6">
            <h2 className="text-xl font-extrabold text-white">Nauka w aplikacji DoMat</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Zadania od nauczyciela i własne ćwiczenia czekają w aplikacji. Zaloguj się tam tym samym PIN-em.
            </p>
            <a href={appLink(data)} className={`${buttonClass()} mt-5`}>Otwórz aplikację</a>
          </Card>
          <Assignments title="Do zrobienia" empty="Wszystko zrobione. Możesz poprawić swoje wyniki w aplikacji." items={todo} />
          {done.length > 0 && <Assignments title="Ukończone" items={done} />}
        </>
      )}
    </Shell>
  );
}

function Assignments({ title, empty, items }: { title: string; empty?: string; items: StudentAssignment[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold text-white">{title}</h2>
      {items.length === 0 && <p className="mt-3 text-sm text-slate-400">{empty}</p>}
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white">{item.department}</h3>
            <p className="mt-1 text-xs text-slate-400">
              {plural(item.taskCount, "pytanie", "pytania", "pytań")}{item.timeLimitMinutes ? ` · limit ${item.timeLimitMinutes} min` : ""}{item.status === "started" ? " · zaczęte" : ""}
            </p>
            {item.best !== null && (
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                Najlepszy wynik: <Pill tone={item.best >= 50 ? "success" : "warning"}>{item.best}%</Pill>
                <span className="text-xs text-slate-400">{plural(item.attempts, "podejście", "podejścia", "podejść")}</span>
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
