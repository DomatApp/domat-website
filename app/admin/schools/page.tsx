"use client";

import React, { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SchoolInvites } from "@/components/admin/SchoolInvites";
import { Button, Card, Field, Loading, Notice, Pill } from "@/components/school/ui";
import { api, useAction, useApi } from "@/lib/school/api";
import { formatDate, plural, students } from "@/lib/school/format";
import type { School } from "@/lib/school/types";

export default function SchoolsPage() {
  const { data: schools, error, reload } = useApi<School[]>("admin/schools");
  const [name, setName] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const create = useAction();

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold text-white">Szkoły</h1>
      <p className="mt-2 text-sm text-slate-300">Dodaj szkołę i wygeneruj jednorazowe kody dla nauczycieli.</p>

      <Card className="mt-8">
        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            void create.run(async () => {
              const school = await api<School>("POST", "admin/schools", { name });
              setName("");
              setOpened(school.id);
              await reload();
            });
          }}
        >
          <Field className="flex-1" label="Nowa szkoła" placeholder="np. Szkoła Podstawowa nr 3 w Złotoryi" maxLength={160} required value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" disabled={create.busy}>Utwórz szkołę</Button>
        </form>
        {create.error && <Notice tone="error" className="mt-4">{create.error}</Notice>}
      </Card>

      <div className="mt-8 space-y-4">
        {!schools ? (
          <Loading error={error} retry={reload} />
        ) : schools.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">Nie ma jeszcze żadnej szkoły. Dodaj pierwszą powyżej.</p>
        ) : (
          schools.map((school) => (
            <Card key={school.id}>
              <button
                type="button"
                aria-expanded={opened === school.id}
                onClick={() => setOpened(opened === school.id ? null : school.id)}
                className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <span>
                  <span className="block text-lg font-extrabold text-white">{school.name}</span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {plural(school.teachers, "nauczyciel", "nauczycieli", "nauczycieli")} · {plural(school.classes, "klasa", "klasy", "klas")} · {students(school.students)} · od {formatDate(school.createdAt)}
                  </span>
                </span>
                <span className="flex items-center gap-3 text-sm font-semibold text-pink-300">
                  {school.openInvites > 0 && <Pill tone="info">{plural(school.openInvites, "wolny kod", "wolne kody", "wolnych kodów")}</Pill>}
                  {opened === school.id ? "Zwiń" : "Kody nauczycieli"}
                </span>
              </button>
              {opened === school.id && <SchoolInvites school={school} onChange={reload} />}
            </Card>
          ))
        )}
      </div>
    </AdminShell>
  );
}
