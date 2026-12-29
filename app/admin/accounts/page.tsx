"use client";

import React, { useState } from "react";
import { AccountActivity } from "@/components/admin/AccountActivity";
import { AccountControl } from "@/components/admin/AccountControl";
import { AccountGrants } from "@/components/admin/AccountGrants";
import { AdminShell } from "@/components/admin/AdminShell";
import { Choice } from "@/components/admin/Choice";
import { Button, Card, Field, Loading, Notice, Pill } from "@/components/school/ui";
import { api, useAction, useApi } from "@/lib/school/api";
import { formatUtc } from "@/lib/school/format";
import type { LearnerAccount } from "@/lib/school/game";
import type { AccountDetails } from "@/lib/school/types";

type Tab = "activity" | "grants" | "control";
const TABS: [Tab, string][] = [["activity", "Aktywność"], ["grants", "Nadawanie"], ["control", "Ban i usunięcie"]];

/** Konto znalezione po e-mailu: co robi uczeń, co mu nadano i czy może korzystać z aplikacji. */
export default function AccountsPage() {
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState<LearnerAccount | null>(null);
  const [deleted, setDeleted] = useState<string | null>(null);
  const { busy, error, run } = useAction();

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold text-white">Konta uczniów</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
        Znajdź konto po e-mailu, żeby zobaczyć jego aktywność, nadać mu rzeczy, zbanować je albo usunąć. Uczeń z konta szkolnego nie ma e-maila, więc tu go nie znajdziesz.
      </p>

      <Card className="mt-8">
        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            setAccount(null);
            setDeleted(null);
            void run(async () => setAccount(await api<LearnerAccount>("POST", "admin/accounts/find", { email })));
          }}
        >
          <Field className="flex-1" label="E-mail konta" type="email" autoComplete="off" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" disabled={busy}>Znajdź</Button>
        </form>
      </Card>
      {error && <Notice tone="error" className="mt-6">{error}</Notice>}
      {deleted && <Notice tone="success" className="mt-6">Konto {deleted} zostało usunięte razem z historią nauki.</Notice>}

      {account && (
        <Account
          key={account.id}
          account={account}
          onChange={setAccount}
          onDeleted={() => {
            setDeleted(account.email);
            setAccount(null);
            setEmail("");
          }}
        />
      )}
    </AdminShell>
  );
}

function Account({ account, onChange, onDeleted }: {
  account: LearnerAccount; onChange: (account: LearnerAccount) => void; onDeleted: () => void;
}) {
  const [tab, setTab] = useState<Tab>("activity");
  const { data, error, reload, setData } = useApi<AccountDetails>(`admin/accounts/${account.id}`);
  const ban = data?.bans.find((item) => item.isInForce);

  return (
    <>
      <Card className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="break-all text-xl font-extrabold text-white">{account.email}</h2>
          {ban && <Pill tone="error">{ban.until ? `ban do ${formatUtc(ban.until)}` : "ban bezterminowy"}</Pill>}
          {data?.isActiveNow && !ban && <Pill tone="success">teraz w aplikacji</Pill>}
          {data && !data.emailConfirmed && <Pill tone="warning">e-mail niepotwierdzony</Pill>}
        </div>
        <p className="text-sm text-slate-400">
          {account.username}{data && `, klasa ${data.grade}, konto od ${formatUtc(data.createdAt)}`}
        </p>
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
        <div className="mt-6"><Choice label="Część konta" options={TABS} value={tab} onChange={setTab} /></div>
      </Card>

      {tab === "grants" ? <AccountGrants account={account} onChange={onChange} />
        : !data ? <div className="mt-6"><Loading error={error} retry={reload} /></div>
        : tab === "activity" ? <AccountActivity data={data} />
        : <AccountControl account={account} data={data} onChange={setData} onDeleted={onDeleted} />}
    </>
  );
}
