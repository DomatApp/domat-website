"use client";

import React, { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { NumberField } from "@/components/admin/NumberField";
import { Button, Card, Confirm, Field, Notice, Pill, Select } from "@/components/school/ui";
import { api, messageOf, useAction } from "@/lib/school/api";
import { PLACES, type GrantKind, type LearnerAccount } from "@/lib/school/game";

type Item = LearnerAccount["items"][number];
type Grant = LearnerAccount["grants"][number];

const LABELS = { ...PLACES, Theme: "Motyw" };
const labelOf = (item: Item) => (item.place ? LABELS[item.place] : item.kind === "Character" ? "Postać" : "Atak");
const keyOf = (item: Item) => `${item.kind}:${item.id}`;
// Serwer podaje czas UTC bez strefy.
const timeOf = (utc: string) => new Date(utc.endsWith("Z") ? utc : `${utc}Z`).toLocaleString("pl-PL", { dateStyle: "medium", timeStyle: "short" });

function describe({ kind, name, amount }: Grant) {
  if (kind === "Sprinkles") return `${amount} posypki`;
  if (kind === "PassLevel") return `Wyższy poziom karnetu: ${amount} punktów, ${name}`;
  if (kind === "Streak") return `Passa zadań: ${amount} dni`;
  return `${kind === "Character" ? "Postać" : kind === "Attack" ? "Atak" : "Rzecz"}: ${name}`;
}

/** Pole z liczbą i przyciskiem. */
function Amount({ button, busy, onGive, ...field }: {
  label: string; hint: string; min: number; max: number; button: string; busy: boolean; onGive: (value: number) => void;
}) {
  const [value, setValue] = useState(NaN);
  return (
    <form
      className="flex items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onGive(value);
        setValue(NaN);
      }}
    >
      <NumberField className="flex-1" disabled={busy || field.min > field.max} value={value} onChange={setValue} {...field} />
      <Button type="submit" look="secondary" className="mt-7" disabled={busy || field.min > field.max}>{button}</Button>
    </form>
  );
}

/** Nadawanie uczniowi tego, co zdobywa się w aplikacji. */
export default function AccountsPage() {
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState<LearnerAccount | null>(null);
  const [choice, setChoice] = useState("");
  const [revoking, setRevoking] = useState<Grant | null>(null);
  const { busy, error, run, setError } = useAction();

  const give = (kind: GrantKind, amount: number, itemId: string | null = null) => void run(async () => {
    setAccount(await api<LearnerAccount>("POST", `admin/accounts/${account!.id}/grants`, { kind, itemId, amount }));
  });
  const missing = account?.items.filter((item) => !item.isOwned) ?? [];
  const chosen = missing.find((item) => keyOf(item) === choice) ?? missing[0];

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold text-white">Konta uczniów</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
        Nadaj uczniowi posypkę, poziom karnetu, passę albo rzeczy. Zobaczy je po odświeżeniu aplikacji. Uczeń z konta szkolnego nie ma e-maila, więc tu go nie znajdziesz.
      </p>

      <Card className="mt-8">
        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            setAccount(null);
            void run(async () => setAccount(await api<LearnerAccount>("POST", "admin/accounts/find", { email })));
          }}
        >
          <Field className="flex-1" label="E-mail konta" type="email" autoComplete="off" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" disabled={busy}>Znajdź</Button>
        </form>
      </Card>
      {error && <Notice tone="error" className="mt-6">{error}</Notice>}

      {account && (
        <>
          <Card className="mt-6">
            <h2 className="break-all text-xl font-extrabold text-white">{account.email}</h2>
            <p className="text-sm text-slate-400">{account.username}</p>
            <dl aria-live="polite" className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                ["Posypka do wydania", account.sprinkles],
                [`Poziom karnetu, ${account.season}`, `${account.level} z ${account.maxLevel}`],
                ["Passa zadań w dniach", account.streak],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                  <dt className="text-sm text-slate-400">{label}</dt>
                  <dd className="text-2xl font-extrabold text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="mt-6">
            <h2 className="text-xl font-extrabold text-white">Nadaj</h2>
            <div className="mt-5 grid gap-6 lg:grid-cols-3">
              <Amount
                key={`${account.id}-posypka`} label="Posypka" hint="Tyle dodasz do obecnej." button="Dodaj" busy={busy}
                min={1} max={100000} onGive={(amount) => give("Sprinkles", amount)}
              />
              <Amount
                key={`${account.id}-poziom`} label="Poziom karnetu" button="Ustaw" busy={busy}
                hint="Razem z nagrodami i posypką za poziomy." min={account.level + 1} max={account.maxLevel} onGive={(amount) => give("PassLevel", amount)}
              />
              <Amount
                key={`${account.id}-passa`} label="Passa zadań w dniach" button="Ustaw" busy={busy}
                hint="Bez posypki za te dni. Przepadnie jak zwykła, gdy uczeń nie rozwiąże dziś zadania." min={account.streak + 1} max={365}
                onGive={(amount) => give("Streak", amount)}
              />
            </div>
            {chosen ? (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
                <Select label="Przebranie, tytuł, motyw, postać albo atak" className="flex-1" value={keyOf(chosen)} onChange={(e) => setChoice(e.target.value)}>
                  {missing.map((item) => <option key={keyOf(item)} value={keyOf(item)}>{labelOf(item)}: {item.name}</option>)}
                </Select>
                <Button look="secondary" disabled={busy} onClick={() => give(chosen.kind, 0, chosen.id)}>Nadaj</Button>
              </div>
            ) : <p className="mt-6 text-sm text-slate-400">Ten uczeń ma już wszystkie rzeczy.</p>}
          </Card>

          <Card className="mt-6">
            <h2 className="text-xl font-extrabold text-white">Co i kto nadał</h2>
            {account.grants.length === 0 && <p className="mt-3 text-sm text-slate-400">Jeszcze nic.</p>}
            <ul className="mt-4 space-y-3">
              {account.grants.map((grant) => (
                <li key={grant.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/40 px-5 py-4">
                  <span className="min-w-0">
                    <span className="block font-bold text-white">{describe(grant)}</span>
                    <span className="block break-words text-sm text-slate-400">
                      {timeOf(grant.givenAt)}, {grant.givenBy ?? "usunięte konto"}
                      {grant.revokedAt && `; cofnięte ${timeOf(grant.revokedAt)}, ${grant.revokedBy ?? "usunięte konto"}`}
                    </span>
                  </span>
                  {grant.revokedAt
                    ? <Pill>cofnięte</Pill>
                    : <Button small look="quiet" aria-label={`Cofnij: ${describe(grant)}`} onClick={() => setRevoking(grant)}>Cofnij</Button>}
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      {account && revoking && (
        <Confirm
          title="Cofnąć nadanie?"
          action="Cofnij"
          onClose={() => setRevoking(null)}
          onConfirm={async () => {
            setError(null);
            try {
              setAccount(await api<LearnerAccount>("POST", `admin/accounts/${account.id}/grants/${revoking.id}/revoke`));
            } catch (problem) {
              setError(messageOf(problem));
            }
            setRevoking(null);
          }}
        >
          {describe(revoking)}. Uczeń to straci, a to, co zdążył kupić za posypkę, zostanie.
          {revoking.kind === "Streak" && " Passa logowania może zostać dłuższa."}
        </Confirm>
      )}
    </AdminShell>
  );
}
