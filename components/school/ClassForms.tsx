"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { api, useAction, useApi } from "@/lib/school/api";
import { students as countStudents } from "@/lib/school/format";
import { MAX_REGISTER_NUMBER, parseNumbers, suggestNumbers } from "@/lib/school/register";
import type { ClassDashboard, Department, StudentCard } from "@/lib/school/types";
import { Button, Field, Loading, Modal, Notice, Select } from "./ui";

/** Okna z ekranu klasy: nowi uczniowie, zadany dział i quiz na żywo. */

const MAX_STUDENTS = 60;

export function AddStudents({
  data, onClose, onCreated,
}: { data: ClassDashboard; onClose: () => void; onCreated: (cards: StudentCard[]) => void }) {
  const { busy, error, run } = useAction();
  const [text, setText] = useState(() => suggestNumbers(data.students.map((student) => student.alias), data.aliasPrefix));
  const free = MAX_STUDENTS - data.students.length;
  const numbers = parseNumbers(text);
  const aliases = numbers?.map((number) => `${data.aliasPrefix}${number}`) ?? [];
  if (free <= 0) {
    return <Modal title="Dodaj uczniów" onClose={onClose}><Notice>Klasa ma już {MAX_STUDENTS} uczniów, czyli najwięcej, ile można.</Notice></Modal>;
  }
  return (
    <Modal title="Dodaj uczniów" onClose={onClose} locked={busy}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => onCreated(await api<StudentCard[]>("POST", `school/classes/${data.id}/students`, { numbers })));
        }}
      >
        <Notice>
          Alias to klasa i numer z dziennika, np. {data.aliasPrefix}19. Do każdego wylosujemy 6-cyfrowy PIN. Imion, nazwisk ani e-maili uczniów nie zapisujemy.
        </Notice>
        <Field
          label="Numery z dziennika" autoComplete="off" maxLength={200} required autoFocus value={text} onChange={(e) => setText(e.target.value)}
          hint={`Np. 1-25 albo z pominięciem numeru: 1-12, 14-25. Możesz dodać jeszcze ${free}.`}
        />
        <p aria-live="polite" className="text-sm text-slate-300">
          {aliases.length > 0
            ? <>{countStudents(aliases.length)}: <b className="text-white">{aliases.length > 4 ? `${aliases.slice(0, 3).join(", ")} … ${aliases.at(-1)}` : aliases.join(", ")}</b></>
            : `Wpisz numery od 1 do ${MAX_REGISTER_NUMBER}, rozdzielone przecinkami.`}
        </p>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy || !numbers} className="w-full">{busy ? "Losuję…" : "Dodaj uczniów i wylosuj PIN-y"}</Button>
      </form>
    </Modal>
  );
}

function DepartmentSelect({ grade, value, onChange }: { grade: number; value: string; onChange: (id: string) => void }) {
  const { data, error, reload } = useApi<Department[]>(`school/departments?grade=${grade}`);
  if (!data) return <Loading error={error} retry={reload} />;
  const topics = data.find((item) => item.id === value)?.topics;
  return (
    <div>
      <Select label="Dział" required value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>Wybierz dział</option>
        {data.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </Select>
      {topics && topics.length > 0 && <p className="mt-2 text-xs leading-relaxed text-slate-400">Tematy: {topics.join(", ")}</p>}
    </div>
  );
}

export function NewAssignment({ data, onClose, onCreated }: { data: ClassDashboard; onClose: () => void; onCreated: () => void }) {
  const { busy, error, run } = useAction();
  const [departmentId, setDepartmentId] = useState("");
  const [taskCount, setTaskCount] = useState("10");
  const [limit, setLimit] = useState("");
  return (
    <Modal title="Zadaj dział" onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            await api("POST", `school/classes/${data.id}/assignments`, {
              departmentId, taskCount: Number(taskCount), timeLimitMinutes: limit ? Number(limit) : null,
            });
            onCreated();
          });
        }}
      >
        <DepartmentSelect grade={data.grade} value={departmentId} onChange={setDepartmentId} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Liczba pytań" type="number" min={3} max={20} required value={taskCount} onChange={(e) => setTaskCount(e.target.value)} />
          <Field label="Limit czasu (min)" type="number" min={1} max={120} placeholder="bez limitu" value={limit} onChange={(e) => setLimit(e.target.value)} />
        </div>
        <p className="text-xs leading-relaxed text-slate-400">Uczniowie rozwiązują zadania w aplikacji DoMat, a algorytm dobiera je każdemu do tego, co już umie. Można podchodzić wiele razy, liczy się najlepszy wynik.</p>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy || !departmentId} className="w-full">{busy ? "Przygotowuję zadania…" : "Zadaj klasie"}</Button>
      </form>
    </Modal>
  );
}

export function NewLiveRoom({ data, onClose }: { data: ClassDashboard; onClose: () => void }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [departmentId, setDepartmentId] = useState("");
  const [questionCount, setQuestionCount] = useState("8");
  const [seconds, setSeconds] = useState("30");
  return (
    <Modal title="Quiz na żywo" onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            const { code } = await api<{ code: string }>("POST", `school/classes/${data.id}/live`, {
              departmentId, questionCount: Number(questionCount), seconds: Number(seconds),
            });
            router.push(`/szkola/na-zywo/${code}?klasa=${data.code}`);
          });
        }}
      >
        <DepartmentSelect grade={data.grade} value={departmentId} onChange={setDepartmentId} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Liczba pytań" type="number" min={3} max={20} required value={questionCount} onChange={(e) => setQuestionCount(e.target.value)} />
          <Select label="Czas na pytanie" value={seconds} onChange={(e) => setSeconds(e.target.value)}>
            {[15, 20, 30, 45, 60, 90].map((value) => <option key={value} value={value}>{value} s</option>)}
          </Select>
        </div>
        <p className="text-xs leading-relaxed text-slate-400">Uczniowie dołączają w aplikacji DoMat, kodem QR albo kodem z tablicy. Wejdą tylko uczniowie tej klasy. Punkty z quizu nie są zapisywane i nie zmieniają statystyk.</p>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy || !departmentId} className="w-full">{busy ? "Przygotowuję pytania…" : "Otwórz pokój"}</Button>
      </form>
    </Modal>
  );
}
