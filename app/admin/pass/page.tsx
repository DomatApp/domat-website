"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArenaEditor } from "@/components/admin/ArenaEditor";
import { OutfitEditor } from "@/components/admin/OutfitEditor";
import { SeasonEditor } from "@/components/admin/SeasonEditor";
import { ShopEditor } from "@/components/admin/ShopEditor";
import { ThemeEditor } from "@/components/admin/ThemeEditor";
import { Button, Confirm, Loading, Notice } from "@/components/school/ui";
import { api, messageOf, useAction, useApi } from "@/lib/school/api";
import type { BalanceRow, GameContent, GameResponse } from "@/lib/school/game";

const SECTIONS = { seasons: "Sezony", shop: "Sklep", outfits: "Przebrania", themes: "Motywy", arena: "Postacie i ataki" };

export default function PassPage() {
  const { data, error, reload } = useApi<GameResponse>("admin/game");
  const [draft, setDraft] = useState<GameContent | null>(null);
  const [section, setSection] = useState<keyof typeof SECTIONS>("seasons");
  const [unfair, setUnfair] = useState<BalanceRow[] | null>(null);
  const [saved, setSaved] = useState(false);
  const { busy, error: failure, run, setError } = useAction();

  useEffect(() => setDraft(data?.content ?? null), [data]);

  const changed = !!data && !!draft && JSON.stringify(draft) !== JSON.stringify(data.content);
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [changed]);

  const change = (next: GameContent) => {
    setSaved(false);
    setDraft(next);
  };
  const body = { version: data?.version, content: draft };
  const store = async () => {
    await api("POST", "admin/game", body);
    await reload();
    setSaved(true);
  };
  const save = () => run(async () => {
    const isArenaChanged = JSON.stringify([draft?.attacks, draft?.characters]) !== JSON.stringify([data?.content.attacks, data?.content.characters]);
    const rows = isArenaChanged ? (await api<BalanceRow[]>("POST", "admin/game/balance", body)).filter((row) => !row.isFair) : [];
    if (rows.length > 0) setUnfair(rows);
    else await store();
  });

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold text-white">Karnet, sklep i Arena</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
        Zmiany widzą uczniowie najpóźniej minutę po zapisaniu. Zaplanowany sezon rusza sam o północy wybranego dnia.
      </p>

      {!data || !draft ? (
        <div className="mt-8"><Loading error={error} retry={reload} /></div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div role="group" aria-label="Część" className="mt-8 flex flex-wrap gap-2">
            {(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((key) => (
              <Button key={key} small look={section === key ? "primary" : "secondary"} aria-pressed={section === key} onClick={() => setSection(key)}>
                {SECTIONS[key]}
              </Button>
            ))}
          </div>

          <div className="mt-6">
            {section === "seasons" && <SeasonEditor data={data} draft={draft} onChange={change} />}
            {section === "shop" && <ShopEditor today={data.today} draft={draft} onChange={change} />}
            {section === "outfits" && <OutfitEditor saved={data.content} draft={draft} onChange={change} />}
            {section === "themes" && <ThemeEditor saved={data.content} draft={draft} onChange={change} />}
            {section === "arena" && <ArenaEditor draft={draft} onChange={change} />}
          </div>

          {failure && <Notice tone="error" className="mt-6 whitespace-pre-line">{failure}</Notice>}
          {saved && !changed && <Notice tone="success" className="mt-6">Zapisane.</Notice>}
          {changed && (
            <div className="sticky bottom-4 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-slate-900 px-5 py-4 shadow-2xl">
              <span className="text-sm font-semibold text-amber-200">Masz niezapisane zmiany.</span>
              <span className="flex gap-3">
                <Button look="secondary" disabled={busy} onClick={() => { setError(null); setDraft(data.content); }}>Odrzuć</Button>
                <Button type="submit" disabled={busy}>{busy ? "Zapisuję…" : "Zapisz"}</Button>
              </span>
            </div>
          )}
        </form>
      )}

      {unfair && (
        <Confirm
          title="Walka może być nierówna"
          action="Zapisz mimo to"
          onClose={() => setUnfair(null)}
          onConfirm={async () => {
            try {
              await store();
            } catch (problem) {
              setError(messageOf(problem));
            }
            setUnfair(null);
          }}
        >
          <p>W próbnych walkach z Don Domatem przy tych samych umiejętnościach ucznia te pozycje wygrywają za często albo za rzadko. Uczciwie jest od 36% do 57%.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {unfair.map((row) => (
              <li key={row.place + row.id}>{row.place === "Attack" ? "Atak" : "Postać"} <b className="text-white">{row.name}</b>: {row.percent}% wygranych</li>
            ))}
          </ul>
        </Confirm>
      )}
    </AdminShell>
  );
}
