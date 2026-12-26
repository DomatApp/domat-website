"use client";

import React, { useState } from "react";
import { Shell } from "@/components/school/Shell";
import { Button, Card, Confirm, CopyButton, Field, Loading, Modal, Notice, Pill, type Tone } from "@/components/school/ui";
import { api, messageOf, useAction, useApi } from "@/lib/school/api";
import { formatDate, plural, students } from "@/lib/school/format";
import type { Invite, School } from "@/lib/school/types";

const STATUS: Record<Invite["status"], [label: string, tone: Tone]> = {
  active: ["Czeka na użycie", "info"],
  used: ["Użyty", "success"],
  expired: ["Wygasł", "muted"],
  revoked: ["Cofnięty", "error"],
};

export default function SchoolsPage() {
  const { data: schools, error, reload } = useApi<School[]>("admin/schools");
  const [name, setName] = useState("");
  const [opened, setOpened] = useState<string | null>(null);
  const create = useAction();

  return (
    <Shell home="/admin/schools" title="SuperAdmin">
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
              {opened === school.id && <Invites school={school} onChange={reload} />}
            </Card>
          ))
        )}
      </div>
    </Shell>
  );
}

function Invites({ school, onChange }: { school: School; onChange: () => Promise<void> }) {
  const { data: invites, error, reload } = useApi<Invite[]>(`admin/schools/${school.id}/invites`);
  const [count, setCount] = useState("5");
  const [validDays, setValidDays] = useState("14");
  const [fresh, setFresh] = useState<{ codes: string[]; expiresAt: string } | null>(null);
  const [revoking, setRevoking] = useState<Invite | null>(null);
  const action = useAction();
  const refresh = async () => {
    await Promise.all([reload(), onChange()]);
  };

  return (
    <div className="mt-6 border-t border-white/10 pt-6">
      <form
        className="flex flex-wrap items-end gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void action.run(async () => {
            setFresh(await api("POST", `admin/schools/${school.id}/invites`, { count: Number(count), validDays: Number(validDays) }));
            await refresh();
          });
        }}
      >
        <Field className="w-32" label="Ile kodów" type="number" min={1} max={50} required value={count} onChange={(e) => setCount(e.target.value)} />
        <Field className="w-40" label="Ważność (dni)" type="number" min={1} max={90} required value={validDays} onChange={(e) => setValidDays(e.target.value)} />
        <Button type="submit" disabled={action.busy}>Generuj kody</Button>
      </form>
      {action.error && <Notice tone="error" className="mt-4">{action.error}</Notice>}

      <div className="mt-6">
        {!invites ? (
          <Loading error={error} retry={reload} />
        ) : invites.length === 0 ? (
          <p className="text-sm text-slate-400">Ta szkoła nie ma jeszcze kodów.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-white/15 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-3">Kod</th><th className="p-3">Status</th><th className="p-3">Ważny do</th>
                  <th className="p-3">Nauczyciel</th><th className="p-3"><span className="sr-only">Akcje</span></th>
                </tr>
              </thead>
              <tbody>
                {invites.map((invite) => (
                  <tr key={invite.id} className="border-b border-white/5">
                    <td className="p-3 font-mono text-slate-200">••••-••••-{invite.hint}</td>
                    <td className="p-3"><Pill tone={STATUS[invite.status][1]}>{STATUS[invite.status][0]}</Pill></td>
                    <td className="p-3 text-slate-300">{formatDate(invite.expiresAt)}</td>
                    <td className="p-3 text-slate-300">
                      {invite.usedAt ? `${invite.teacher ?? "konto usunięte"}, ${formatDate(invite.usedAt)}` : "–"}
                    </td>
                    <td className="p-3 text-right">
                      {(invite.status === "active" || (invite.status === "used" && invite.teacher)) && (
                        <Button small look="quiet" onClick={() => setRevoking(invite)}>
                          {invite.status === "used" ? "Odbierz dostęp" : "Cofnij"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {fresh && (
        <Modal title="Nowe kody aktywacyjne" onClose={() => setFresh(null)}>
          <Notice tone="warning">Skopiuj kody teraz. W bazie zostaje tylko ich skrót, więc po zamknięciu okna nie da się ich odczytać.</Notice>
          <ul className="mt-5 space-y-2">
            {fresh.codes.map((code) => (
              <li key={code} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                <span className="font-mono text-base font-bold tracking-wider text-white">{code}</span>
                <CopyButton text={code} />
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">Ważne do {formatDate(fresh.expiresAt)}. Nauczyciel wpisuje kod na {location.host}/szkola/aktywacja</p>
            <CopyButton text={fresh.codes.join("\n")} label="Kopiuj wszystkie" />
          </div>
        </Modal>
      )}

      {revoking && (
        <Confirm
          title={revoking.status === "used" ? "Odebrać dostęp nauczycielowi?" : "Cofnąć kod?"}
          action={revoking.status === "used" ? "Odbierz dostęp" : "Cofnij kod"}
          onClose={() => setRevoking(null)}
          onConfirm={async () => {
            try {
              await api("POST", `admin/invites/${revoking.id}/revoke`);
            } catch (problem) {
              action.setError(messageOf(problem));
            }
            setRevoking(null);
            await refresh();
          }}
        >
          {revoking.status === "used"
            ? `${revoking.teacher} od razu straci dostęp do swoich klas w tej szkole. Klasy i wyniki zostaną w bazie.`
            : "Kod przestanie działać. Pozostałe kody nadal będą aktywne."}
        </Confirm>
      )}
    </div>
  );
}
