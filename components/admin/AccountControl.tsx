"use client";

import React, { useState } from "react";
import { Button, Card, Confirm, Field, Modal, Notice, Pill, Select } from "@/components/school/ui";
import { api, useAction } from "@/lib/school/api";
import { formatUtc, plural } from "@/lib/school/format";
import type { LearnerAccount } from "@/lib/school/game";
import type { AccountDetails } from "@/lib/school/types";

const LENGTHS: [string, string][] = [["1", "1 dzień"], ["7", "7 dni"], ["30", "30 dni"], ["", "Bezterminowo"]];

/** Ban, wylogowanie, potwierdzenie e-maila i usunięcie konta. */
export function AccountControl({ account, data, onChange, onDeleted }: {
  account: LearnerAccount; data: AccountDetails; onChange: (data: AccountDetails) => void; onDeleted: () => void;
}) {
  const [reason, setReason] = useState("");
  const [days, setDays] = useState("7");
  const [asked, setAsked] = useState<"ban" | "delete" | null>(null);
  const { busy, error, run } = useAction();
  const ban = data.bans.find((item) => item.isInForce);

  const act = (action: string, body?: object) => run(async () => {
    onChange(await api<AccountDetails>("POST", `admin/accounts/${account.id}/${action}`, body));
  });

  return (
    <>
      {error && <Notice tone="error" className="mt-6">{error}</Notice>}
      {data.protected && <Notice tone="warning" className="mt-6">{data.protected}</Notice>}

      <Card className="mt-6">
        <h2 className="text-xl font-extrabold text-white">Ban</h2>
        {ban ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm leading-relaxed text-slate-300">
              Konto jest zablokowane {ban.until ? `do ${formatUtc(ban.until)}` : "bezterminowo"}. Powód: {ban.reason}
            </p>
            <Button look="secondary" disabled={busy} onClick={() => void act("ban/lift")}>Zdejmij ban</Button>
          </div>
        ) : (
          <form
            className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start"
            onSubmit={(event) => {
              event.preventDefault();
              setAsked("ban");
            }}
          >
            <Field
              className="flex-1" label="Powód" hint="Zobaczy go właściciel konta przy logowaniu." required maxLength={200}
              disabled={busy || !!data.protected} value={reason} onChange={(e) => setReason(e.target.value)}
            />
            <Select label="Na ile" className="sm:w-44" disabled={busy || !!data.protected} value={days} onChange={(e) => setDays(e.target.value)}>
              {LENGTHS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
            <Button type="submit" look="danger" className="sm:mt-7" disabled={busy || !!data.protected}>Zbanuj</Button>
          </form>
        )}
        {data.bans.length > 0 && (
          <ul className="mt-6 space-y-3">
            {data.bans.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/40 px-5 py-4">
                <span className="min-w-0">
                  <span className="block break-words font-bold text-white">{item.reason}</span>
                  <span className="block break-words text-sm text-slate-400">
                    {formatUtc(item.givenAt)}, {item.givenBy ?? "usunięte konto"}; {item.until ? `do ${formatUtc(item.until)}` : "bezterminowo"}
                    {item.liftedAt && `; zdjęty ${formatUtc(item.liftedAt)}, ${item.liftedBy ?? "usunięte konto"}`}
                  </span>
                </span>
                <Pill tone={item.isInForce ? "error" : "muted"}>{item.isInForce ? "trwa" : item.liftedAt ? "zdjęty" : "minął"}</Pill>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="text-xl font-extrabold text-white">Pomoc z kontem</h2>
        <Row text={`Wyloguj ze wszystkich urządzeń, na przykład gdy ktoś zna hasło. Zalogowane: ${data.devices}. Zadziała najpóźniej po godzinie.`}>
          <Button look="secondary" disabled={busy || data.devices === 0} onClick={() => void act("sign-out")}>Wyloguj</Button>
        </Row>
        {!data.emailConfirmed && (
          <Row text="Potwierdź e-mail ręcznie, gdy kod do ucznia nie dochodzi, a wiesz, że to jego adres.">
            <Button look="secondary" disabled={busy} onClick={() => void act("confirm-email")}>Potwierdź e-mail</Button>
          </Row>
        )}
      </Card>

      <Card className="mt-6 border-rose-500/40">
        <h2 className="text-xl font-extrabold text-white">Usunięcie konta</h2>
        <Row text="Usuwa konto, historię nauki, karnet, posypkę i zakupy. Tego nie da się cofnąć.">
          <Button look="danger" disabled={busy || !!data.protected} onClick={() => setAsked("delete")}>Usuń konto</Button>
        </Row>
      </Card>

      {asked === "ban" && (
        <Confirm
          title="Zbanować to konto?"
          action="Zbanuj"
          onClose={() => setAsked(null)}
          onConfirm={async () => {
            await act("ban", { reason, days: days ? Number(days) : null });
            setReason("");
            setAsked(null);
          }}
        >
          {account.email} od razu straci dostęp do aplikacji: {LENGTHS.find(([value]) => value === days)![1].toLowerCase()}. Nauka i rzeczy zostaną. Ban możesz zdjąć.
        </Confirm>
      )}
      {asked === "delete" && <DeleteAccount account={account} classes={data.classes} onClose={() => setAsked(null)} onDeleted={onDeleted} />}
    </>
  );
}

function Row({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
      <p className="max-w-2xl flex-1 basis-64 text-sm leading-relaxed text-slate-300">{text}</p>
      {children}
    </div>
  );
}

/** Usunięcia nie da się cofnąć, więc trzeba przepisać e-mail konta. */
function DeleteAccount({ account, classes, onClose, onDeleted }: {
  account: LearnerAccount; classes: number; onClose: () => void; onDeleted: () => void;
}) {
  const [typed, setTyped] = useState("");
  const { busy, error, run } = useAction();
  return (
    <Modal title="Usunąć konto na zawsze?" onClose={onClose} locked={busy}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            await api("POST", `admin/accounts/${account.id}/delete`, { email: typed });
            onDeleted();
          });
        }}
      >
        <p className="text-sm leading-relaxed text-slate-300">
          Zniknie konto {account.email} i cała jego historia nauki. Tego nie da się cofnąć.
          {classes > 0 && ` To konto nauczyciela: znikną też ${plural(classes, "klasa", "klasy", "klas")} i historia nauki uczniów z tych klas.`}
        </p>
        <Field className="mt-4" label="Przepisz e-mail konta" type="email" autoComplete="off" required value={typed} onChange={(e) => setTyped(e.target.value)} />
        {error && <Notice tone="error" className="mt-4">{error}</Notice>}
        <div className="mt-6 flex justify-end gap-3">
          <Button look="secondary" disabled={busy} onClick={onClose}>Anuluj</Button>
          <Button type="submit" look="danger" disabled={busy || typed.trim().toLowerCase() !== account.email?.toLowerCase()}>
            {busy ? "Usuwam…" : "Usuń na zawsze"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
