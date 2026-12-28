import React, { useState } from "react";
import { Button, Card, Field, Pill, Select } from "@/components/school/ui";
import { nextDay, PLACES, type GameContent, type ShopItem } from "@/lib/school/game";
import { NumberField } from "./NumberField";

/** Co, za ile i do kiedy można kupić. */
export function ShopEditor({ today, draft, onChange }: { today: string; draft: GameContent; onChange: (next: GameContent) => void }) {
  const { shop } = draft;
  const things = [
    ...draft.themes.map((item) => ({ id: item.id, name: item.name, kind: "Motyw" })),
    ...draft.outfits.filter((item) => item.place !== "Title").map((item) => ({ id: item.id, name: item.name, kind: PLACES[item.place] })),
  ];
  const missing = things.filter((thing) => !shop.some((item) => item.id === thing.id));
  const [choice, setChoice] = useState("");
  const chosen = missing.find((thing) => thing.id === choice) ?? missing[0];

  const list = (title: string, hint: string, isSeasonal: boolean) => (
    <Card>
      <h2 className="text-xl font-extrabold text-white">{title}</h2>
      <p className="mt-1 text-sm text-slate-300">{hint}</p>
      <ul className="mt-5 space-y-3">
        {shop.map((item, index) => {
          if ((item.lastDay !== null) !== isSeasonal) return null;
          const thing = things.find((entry) => entry.id === item.id);
          const set = (part: Partial<ShopItem>) => onChange({ ...draft, shop: shop.with(index, { ...item, ...part }) });
          return (
            <li key={item.id} className="grid items-end gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4 sm:grid-cols-[minmax(0,1fr)_7rem_11rem_auto]">
              <p className="pb-3">
                <span className="block text-sm text-slate-400">{thing?.kind}</span>
                <span className="font-bold text-white">{thing?.name}</span>{" "}
                {item.lastDay && item.lastDay < today && <Pill tone="warning">zakończona</Pill>}
              </p>
              <NumberField label="Cena" min={1} max={100000} value={item.price} onChange={(price) => set({ price })} />
              {item.lastDay !== null
                ? <Field label="Ostatni dzień" type="date" required className="[&>input]:[color-scheme:dark]" value={item.lastDay} onChange={(e) => set({ lastDay: e.target.value })} />
                : <Button small look="secondary" className="mb-1.5" onClick={() => set({ lastDay: nextDay(today, 7) })}>Zrób ofertę sezonową</Button>}
              <span className="mb-1.5 flex gap-2">
                {item.lastDay !== null && <Button small look="secondary" onClick={() => set({ lastDay: null })}>Na stałe</Button>}
                <Button small look="quiet" aria-label={`Usuń ze sklepu: ${thing?.name}`} onClick={() => onChange({ ...draft, shop: shop.toSpliced(index, 1) })}>Usuń</Button>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-extrabold text-white">Dodaj do sklepu</h2>
        <p className="mt-1 text-sm text-slate-300">Nową polewę, ubranie albo motyw utwórz najpierw w zakładce „Przebrania” lub „Motywy”. Kto coś kupił, ma to także po usunięciu ze sklepu.</p>
        {chosen ? (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <Select label="Rzecz" className="flex-1" value={chosen.id} onChange={(e) => setChoice(e.target.value)}>
              {missing.map((thing) => <option key={thing.id} value={thing.id}>{thing.kind}: {thing.name}</option>)}
            </Select>
            <Button look="secondary" onClick={() => onChange({ ...draft, shop: [{ id: chosen.id, price: 300, lastDay: null }, ...shop] })}>Na stałe</Button>
            <Button look="secondary" onClick={() => onChange({ ...draft, shop: [{ id: chosen.id, price: 300, lastDay: nextDay(today, 7) }, ...shop] })}>Oferta sezonowa</Button>
          </div>
        ) : <p className="mt-5 text-sm text-slate-400">Wszystko już jest w sklepie.</p>}
      </Card>
      {list("Oferty sezonowe", "Same znikają o północy po ostatnim dniu.", true)}
      {list("Stale w sklepie", "Zawsze do kupienia.", false)}
    </div>
  );
}
