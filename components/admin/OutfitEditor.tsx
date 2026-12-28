import React, { useState } from "react";
import { Button, Card, Field, Pill, Select } from "@/components/school/ui";
import { newId, PLACES, type GameContent, type Outfit, type OutfitPlace } from "@/lib/school/game";
import { FileField, fileUrl } from "./FileField";
import { usesOf } from "./usesOf";

/** Polewy, ubrania i tytuły. Do sklepu i karnetu dodaje się je w tamtych zakładkach. */
export function OutfitEditor({ saved, draft, onChange }: { saved: GameContent; draft: GameContent; onChange: (next: GameContent) => void }) {
  const [place, setPlace] = useState<OutfitPlace>("Icing");
  const { outfits, characters } = draft;
  const set = (id: string, part: Partial<Outfit>) => onChange({ ...draft, outfits: outfits.map((item) => (item.id === id ? { ...item, ...part } : item)) });
  const setFit = (id: string, characterId: string, fits: boolean) => onChange({
    ...draft,
    characters: characters.map((item) => (item.id !== characterId ? item : {
      ...item, unfitIds: fits ? item.unfitIds?.filter((unfit) => unfit !== id) : [...(item.unfitIds ?? []), id],
    })),
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Select label="Rodzaj" className="flex-1" value={place} onChange={(e) => setPlace(e.target.value as OutfitPlace)}>
          {Object.entries(PLACES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </Select>
        <Button
          look="secondary"
          onClick={() => onChange({
            ...draft,
            outfits: [{
              id: newId(PLACES[place], [...outfits, ...draft.themes].map((item) => item.id)), name: `Nowa rzecz: ${PLACES[place].toLowerCase()}`,
              place, color: place === "Icing" ? "#7C3AED" : null, image: null,
            }, ...outfits],
          })}
        >
          + Dodaj
        </Button>
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
        Zapisanego przebrania nie można usunąć, bo uczeń może je już mieć. Żeby nikt więcej go nie kupił, usuń je ze sklepu.
      </p>
      <ul className="mt-5 grid gap-4 lg:grid-cols-2">
        {outfits.filter((item) => item.place === place).map((item) => {
          const before = saved.outfits.find((old) => old.id === item.id);
          const uses = usesOf(draft, item.id);
          return (
            <li key={item.id}>
              <Card className="h-full space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-extrabold text-white">{item.name || "Bez nazwy"}</h2>
                  <span className="flex flex-wrap items-center gap-2">
                    {uses.length > 0 ? uses.map((use) => <Pill key={use} tone="info">{use}</Pill>) : <Pill tone="warning">nie do zdobycia</Pill>}
                    {!before && uses.length === 0 && (
                      <Button
                        small look="quiet" aria-label={`Usuń ${item.name}`}
                        onClick={() => onChange({
                          ...draft, outfits: outfits.filter((other) => other.id !== item.id),
                          characters: characters.map((card) => ({ ...card, unfitIds: card.unfitIds?.filter((id) => id !== item.id) })),
                        })}
                      >
                        Usuń
                      </Button>
                    )}
                  </span>
                </div>
                <div className="flex gap-4">
                  <Field label="Nazwa" className="flex-1" maxLength={40} required value={item.name} onChange={(e) => set(item.id, { name: e.target.value })} />
                  {place === "Icing" && (
                    <Field label="Kolor" type="color" className="w-24 [&>input]:h-[50px] [&>input]:p-1.5" value={item.color ?? "#000000"} onChange={(e) => set(item.id, { color: e.target.value.toUpperCase() })} />
                  )}
                </div>
                {place !== "Icing" && place !== "Title" && (
                  <div className="flex items-start gap-4">
                    {item.image && (
                      <div className="relative size-24 shrink-0" aria-hidden>
                        <div className="absolute inset-[16.67%] rounded-full bg-[#FF52A8]" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={fileUrl(item.image)} alt="" className="absolute inset-0 size-full object-contain" />
                      </div>
                    )}
                    <FileField
                      label="Obrazek" kind="image" value={item.image}
                      hint={`${before && !before.image && !item.image ? "To przebranie rysuje aplikacja. Możesz je zastąpić obrazkiem. " : ""}Kwadratowy PNG lub WebP bez tła, do 1 MB. Różowe koło w podglądzie to postać: zajmuje środkowe dwie trzecie obrazka.`}
                      onChange={(image) => set(item.id, { image })}
                      onClear={before && !before.image ? () => set(item.id, { image: null }) : undefined} clearText="Wróć do rysunku"
                    />
                  </div>
                )}
                {place !== "Title" && (
                  <fieldset>
                    <legend className="mb-1.5 text-sm font-semibold text-slate-200">Pasuje do postaci</legend>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
                      {characters.map((card) => {
                        const isBlocked = place === "Icing" && !!card.noIcing;
                        return (
                          <label key={card.id} className="flex items-center gap-2">
                            <input
                              type="checkbox" className="size-5 accent-fuchsia-500" disabled={isBlocked}
                              checked={!isBlocked && !card.unfitIds?.includes(item.id)} onChange={(e) => setFit(item.id, card.id, e.target.checked)}
                            />
                            {card.name}{isBlocked && " (bez polew)"}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
