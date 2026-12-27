"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/school/Shell";
import { Button, Card, Field, Loading, Modal, Notice, Pill, Select } from "@/components/school/ui";
import { api, useAction, useApi } from "@/lib/school/api";
import { GRADES, gradeName } from "@/lib/school/curriculum";
import { formatDate, students, tasks } from "@/lib/school/format";
import type { ClassRow, TeacherHome } from "@/lib/school/types";

export default function TeacherHomePage() {
  const { data, error, reload } = useApi<TeacherHome>("school/classes");
  const [creating, setCreating] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const archived = data?.classes.filter((item) => item.archivedAt) ?? [];
  const current = data?.classes.filter((item) => !item.archivedAt) ?? [];

  return (
    <Shell home="/szkola/panel" title="Panel nauczyciela">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold text-white">Moje klasy</h1>
        {data && data.schools.length > 0 && <Button onClick={() => setCreating(true)}>Dodaj klasę</Button>}
      </div>

      <div className="mt-8">
        {!data ? (
          <Loading error={error} retry={reload} />
        ) : data.schools.length === 0 ? (
          <Notice tone="warning">Twoje konto nie jest teraz przypisane do żadnej szkoły. Poproś opiekuna DoMat o nowy kod aktywacyjny.</Notice>
        ) : current.length === 0 ? (
          <Card className="text-center">
            <h2 className="text-lg font-bold text-white">Zacznij od pierwszej klasy</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
              Potem dodasz uczniów po numerach z dziennika i zadasz pierwszy dział. Nie potrzebujesz ich imion ani e-maili.
            </p>
          </Card>
        ) : (
          <ClassGrid classes={current} />
        )}

        {archived.length > 0 && (
          <div className="mt-10">
            <Button small look="quiet" aria-expanded={showArchive} onClick={() => setShowArchive(!showArchive)}>
              {showArchive ? "Ukryj archiwum" : `Archiwum (${archived.length})`}
            </Button>
            {showArchive && <div className="mt-4"><ClassGrid classes={archived} /></div>}
          </div>
        )}
      </div>

      {creating && data && <NewClass schools={data.schools} onClose={() => setCreating(false)} />}
    </Shell>
  );
}

function ClassGrid({ classes }: { classes: ClassRow[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {classes.map((item) => (
        <Link
          key={item.id}
          href={`/szkola/klasa/${item.id}`}
          className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-xl transition hover:border-pink-500/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="truncate text-xl font-extrabold text-white">{item.name}</span>
            {item.archivedAt ? <Pill>Archiwum</Pill> : <Pill tone="info">Poziom {item.grade}</Pill>}
          </span>
          <span className="mt-1 block truncate text-xs text-slate-400">{item.school}</span>
          <span className="mt-5 block text-sm text-slate-300">{students(item.students)} · {tasks(item.assignments)}</span>
          <span className="mt-1 block text-xs text-slate-400">
            {item.archivedAt ? `W archiwum od ${formatDate(item.archivedAt)}` : `Kod klasy: ${item.code}`}
          </span>
        </Link>
      ))}
    </div>
  );
}

function NewClass({ schools, onClose }: { schools: TeacherHome["schools"]; onClose: () => void }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(String(GRADES[0]));
  const [schoolId, setSchoolId] = useState(schools[0].id);
  return (
    <Modal title="Nowa klasa" onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            const created = await api<ClassRow>("POST", "school/classes", { schoolId, name, grade: Number(grade) });
            router.push(`/szkola/klasa/${created.id}`);
          });
        }}
      >
        <Field label="Nazwa klasy" placeholder="np. 5a" maxLength={80} required autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        <Select label="Poziom zadań" value={grade} onChange={(e) => setGrade(e.target.value)}>
          {GRADES.map((value) => <option key={value} value={value}>{gradeName(value)}</option>)}
        </Select>
        {schools.length > 1 && (
          <Select label="Szkoła" value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
            {schools.map((school) => <option key={school.id} value={school.id}>{school.name}</option>)}
          </Select>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full">Utwórz klasę</Button>
      </form>
    </Modal>
  );
}
