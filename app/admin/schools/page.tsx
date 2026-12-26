"use client";

import React, { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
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
              {opened === school.id && <Invites school={school} onChange={reload} />}
            </Card>
          ))
        )}
      </div>
    </AdminShell>
  );
}

/** Kod jest zasłonięty, dopóki ktoś nie poprosi o podgląd. */
function InviteCode({ invite }: { invite: Invite }) {
  const [code, setCode] = useState<string | null>(null);
  const { busy, error, run } = useAction();
  // Użyty albo cofnięty kod nie jest już do niczego potrzebny.
  const shown = isUnused(invite) ? code : null;
  return (
    <div>
      <div className="flex items-center gap-2 whitespace-nowrap">
        <span className="font-mono text-slate-200">{shown ?? `••••-••••-${invite.hint}`}</span>
        {shown ? (
          <>
            <CopyButton text={shown} />
            <Button small look="quiet" onClick={() => setCode(null)}>Ukryj</Button>
          </>
        ) : invite.canReveal && (
          <Button
            small look="quiet" disabled={busy}
            onClick={() => void run(async () => setCode((await api<{ code: string }>("GET", `admin/invites/${invite.id}/code`)).code))}
          >
            Pokaż
          </Button>
        )}
      </div>
      {error && <p role="alert" className="mt-1 max-w-64 text-xs text-rose-200">{error}</p>}
    </div>
  );
}

const isUnused = (invite: Invite) => invite.status === "active" || invite.status === "expired";

/** Nowy termin dla jednego kodu albo dla wszystkich nieużytych kodów szkoły. */
function Extend({ school, invites, all, onClose, onDone }: {
  school: School;
  invites: Invite[];
  all: boolean;
  onClose: () => void;
  onDone: (message: string) => Promise<void>;
}) {
  const [validDays, setValidDays] = useState("14");
  const { busy, error, run } = useAction();
  const expired = invites.filter((invite) => invite.status === "expired").length;
  return (
    <Modal title={all ? "Przedłuż wszystkie kody szkoły" : `Przedłuż kod ••••-••••-${invites[0].hint}`} onClose={onClose} locked={busy}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            const result = await api<{ count: number; expiresAt: string }>("POST", `admin/schools/${school.id}/invites/extend`, {
              validDays: Number(validDays), inviteId: all ? null : invites[0].id,
            });
            await onDone(`Przedłużono ${plural(result.count, "kod", "kody", "kodów")}. Nowy termin: ${formatDate(result.expiresAt)}.`);
          });
        }}
      >
        <p className="text-sm leading-relaxed text-slate-300">
          {all && `Szkoła ma ${plural(invites.length, "nieużyty kod", "nieużyte kody", "nieużytych kodów")}${expired > 0 ? `, w tym wygasłe: ${expired}` : ""}. `}
          {expired > 0 && (all ? "Wygasłe znów zaczną działać. " : "Ten kod wygasł i znów zacznie działać. ")}
          Kod, który ma już dłuższy termin, zostanie bez zmian.
        </p>
        <Field className="mt-5" label="Ważność od dziś (dni)" type="number" min={1} max={90} required value={validDays} onChange={(e) => setValidDays(e.target.value)} />
        {error && <Notice tone="error" className="mt-4">{error}</Notice>}
        <div className="mt-6 flex justify-end gap-3">
          <Button look="secondary" disabled={busy} onClick={onClose}>Anuluj</Button>
          <Button type="submit" disabled={busy}>Przedłuż</Button>
        </div>
      </form>
    </Modal>
  );
}

function Invites({ school, onChange }: { school: School; onChange: () => Promise<void> }) {
  const { data: invites, error, reload } = useApi<Invite[]>(`admin/schools/${school.id}/invites`);
  const [count, setCount] = useState("5");
  const [validDays, setValidDays] = useState("14");
  const [fresh, setFresh] = useState<{ codes: string[]; expiresAt: string } | null>(null);
  const [revoking, setRevoking] = useState<Invite | null>(null);
  const [extending, setExtending] = useState<Invite | "all" | null>(null);
  const [extended, setExtended] = useState<string | null>(null);
  const action = useAction();
  const refresh = async () => {
    await Promise.all([reload(), onChange()]);
  };

  const unused = invites?.filter(isUnused) ?? [];

  return (
    <div className="mt-6 border-t border-white/10 pt-6">
      <form
        className="flex flex-wrap items-end gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setExtended(null);
          void action.run(async () => {
            setFresh(await api("POST", `admin/schools/${school.id}/invites`, { count: Number(count), validDays: Number(validDays) }));
            await refresh();
          });
        }}
      >
        <Field className="w-32" label="Ile kodów" type="number" min={1} max={50} required value={count} onChange={(e) => setCount(e.target.value)} />
        <Field className="w-40" label="Ważność (dni)" type="number" min={1} max={90} required value={validDays} onChange={(e) => setValidDays(e.target.value)} />
        <Button type="submit" disabled={action.busy}>Generuj kody</Button>
        {unused.length > 0 && (
          <Button look="secondary" disabled={action.busy} onClick={() => setExtending("all")}>Przedłuż wszystkie kody</Button>
        )}
      </form>
      {action.error && <Notice tone="error" className="mt-4">{action.error}</Notice>}
      {extended && <Notice tone="success" className="mt-4">{extended}</Notice>}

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
                    <td className="p-3"><InviteCode invite={invite} /></td>
                    <td className="p-3"><Pill tone={STATUS[invite.status][1]}>{STATUS[invite.status][0]}</Pill></td>
                    <td className="p-3 text-slate-300">{formatDate(invite.expiresAt)}</td>
                    <td className="p-3 text-slate-300">
                      {invite.usedAt ? `${invite.teacher ?? "konto usunięte"}, ${formatDate(invite.usedAt)}` : "–"}
                    </td>
                    <td className="p-3 text-right">
                      {isUnused(invite) && <Button small look="quiet" onClick={() => setExtending(invite)}>Przedłuż</Button>}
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
          <Notice>Każdy kod działa raz. Dopóki nikt go nie użyje, odczytasz go ponownie na liście.</Notice>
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

      {extending && (
        <Extend
          school={school}
          invites={extending === "all" ? unused : [extending]}
          all={extending === "all"}
          onClose={() => setExtending(null)}
          onDone={async (message) => {
            action.setError(null);
            setExtended(message);
            setExtending(null);
            await refresh();
          }}
        />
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
