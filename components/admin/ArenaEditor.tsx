"use client";

import React from "react";
import { Button, Card, Field, Pill, Select } from "@/components/school/ui";
import { newId, type Attack, type Character, type GameContent } from "@/lib/school/game";
import { NumberField } from "./NumberField";

const GRID = "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

/** Postacie i ataki. Zdobywa się je, gdy są nagrodą w którymś sezonie. */
export function ArenaEditor({ draft, onChange }: { draft: GameContent; onChange: (next: GameContent) => void }) {
  const { attacks, characters, seasons } = draft;
  const seasonsWith = (place: "Attack" | "Character", id: string) =>
    seasons.filter((season) => season.rewards.some((reward) => reward.place === place && reward.id === id)).map((season) => season.name);

  const setCharacter = (index: number, part: Partial<Character>) => onChange({ ...draft, characters: characters.with(index, { ...characters[index], ...part }) });
  const setAttack = (index: number, part: Partial<Attack>) => onChange({ ...draft, attacks: attacks.with(index, { ...attacks[index], ...part }) });

  return (
    <div className="space-y-10">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-white">Postacie</h2>
          <Button
            small look="secondary"
            onClick={() => onChange({
              ...draft,
              characters: [...characters, { ...characters[0], id: newId("postac", characters.map((item) => item.id)), name: "Nowa postać", color: "#7C3AED", isForEveryone: false, noIcing: false, unfitIds: null }],
            })}
          >
            + Nowa postać
          </Button>
        </div>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-300">
          Nowa postać wygląda jak donat w wybranym kolorze. Własny rysunek trzeba dodać w aplikacji. Żeby uczniowie mogli ją zdobyć, dodaj ją do nagród sezonu. Ataki postaci, którą uczeń ma, może on dać też innym swoim postaciom.
        </p>
        <div className="mt-5 space-y-4">
          {characters.map((item, index) => {
            const where = seasonsWith("Character", item.id);
            return (
              <Card key={item.id}>
                <Heading
                  name={item.name} note={index === 0 || item.isForEveryone ? "mają wszyscy" : where.length > 0 ? `nagroda: ${where.join(", ")}` : null}
                  canRemove={index > 0 && where.length === 0} onRemove={() => onChange({ ...draft, characters: characters.toSpliced(index, 1) })}
                />
                <div className={GRID}>
                  <Field label="Nazwa" maxLength={40} required value={item.name} onChange={(e) => setCharacter(index, { name: e.target.value })} />
                  <Field label="Kolor" type="color" className="[&>input]:h-[50px] [&>input]:p-1.5" value={item.color} onChange={(e) => setCharacter(index, { color: e.target.value.toUpperCase() })} />
                  <NumberField label="Życie" min={20} max={300} value={item.maxHp} onChange={(maxHp) => setCharacter(index, { maxHp })} />
                  <NumberField label="Siła zwykłego ataku" min={0.5} max={10} step={0.1} value={item.attack} onChange={(attack) => setCharacter(index, { attack })} />
                  <Select label="Zwykłe ataki na sekundę" value={item.attacksPerSecond} onChange={(e) => setCharacter(index, { attacksPerSecond: Number(e.target.value) })}>
                    {[1, 2, 4].map((count) => <option key={count}>{count}</option>)}
                  </Select>
                  <NumberField label="Energia za zwykły atak" min={1} max={20} value={item.energyPerAttack} onChange={(energyPerAttack) => setCharacter(index, { energyPerAttack })} />
                  <NumberField label="Tarcza na początku" min={0} max={60} value={item.shield} onChange={(shield) => setCharacter(index, { shield })} />
                  {[0, 1].map((slot) => (
                    <Select key={slot} label={slot === 0 ? "Pierwszy atak ultra" : "Drugi atak ultra"} value={item.ultraIds[slot]} onChange={(e) => setCharacter(index, { ultraIds: item.ultraIds.with(slot, e.target.value) })}>
                      {attacks.map((attack) => <option key={attack.id} value={attack.id} disabled={attack.id === item.ultraIds[1 - slot]}>{attack.name}</option>)}
                    </Select>
                  ))}
                  <Select label="Polewy" value={item.noIcing ? "none" : "all"} onChange={(e) => setCharacter(index, { noIcing: e.target.value === "none" })}>
                    <option value="all">Może nosić polewy</option>
                    <option value="none">Żadna polewa nie pasuje</option>
                  </Select>
                  {index > 0 && (
                    <Select label="Kto ją ma" value={item.isForEveryone ? "all" : "earned"} onChange={(e) => setCharacter(index, { isForEveryone: e.target.value === "all" })}>
                      <option value="earned">Trzeba ją zdobyć</option>
                      <option value="all">Każdy uczeń</option>
                    </Select>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-white">Ataki ultra</h2>
          <Button
            small look="secondary"
            onClick={() => onChange({
              ...draft,
              attacks: [...attacks, {
                id: newId("atak", attacks.map((item) => item.id)), name: "Nowy atak", multiplier: 24, energy: 60, task: "Normal", ability: "None", abilityPower: 0, effect: "Punch",
              }],
            })}
          >
            + Nowy atak
          </Button>
        </div>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-300">
          Obrażenia to siła zwykłego ataku postaci razy siła ataku ultra. Przy zapisie serwer rozgrywa próbne walki i ostrzega, gdy coś jest za mocne albo za słabe.
        </p>
        <div className="mt-5 space-y-4">
          {attacks.map((item, index) => {
            const where = seasonsWith("Attack", item.id);
            const owners = characters.filter((character) => character.ultraIds.includes(item.id)).map((character) => character.name);
            const uses = [...owners.map((name) => `atak: ${name}`), ...where.map((name) => `nagroda: ${name}`)];
            return (
              <Card key={item.id}>
                <Heading
                  name={item.name} note={uses.join(", ") || null}
                  canRemove={uses.length === 0} onRemove={() => onChange({ ...draft, attacks: attacks.toSpliced(index, 1) })}
                />
                <div className={GRID}>
                  <Field label="Nazwa" maxLength={40} required value={item.name} onChange={(e) => setAttack(index, { name: e.target.value })} />
                  <NumberField label="Siła" min={1} max={60} step={0.5} value={item.multiplier} onChange={(multiplier) => setAttack(index, { multiplier })} />
                  <NumberField label="Potrzebna energia" min={10} max={100} value={item.energy} onChange={(energy) => setAttack(index, { energy })} />
                  <Select label="Zadanie" value={item.task} onChange={(e) => setAttack(index, { task: e.target.value as Attack["task"] })}>
                    <option value="Normal">Zwykłe</option>
                    <option value="Hard">Trudniejsze</option>
                  </Select>
                  <Select
                    label="Dodatkowy efekt" value={item.ability}
                    onChange={(e) => {
                      const ability = e.target.value as Attack["ability"];
                      setAttack(index, { ability, abilityPower: ability === "None" ? 0 : item.abilityPower || 10 });
                    }}
                  >
                    <option value="None">Brak</option>
                    <option value="RaiseShield">Wzmacnia własną tarczę</option>
                    <option value="BreakShield">Osłabia tarczę rywala</option>
                    <option value="Heal">Przywraca życie</option>
                  </Select>
                  {item.ability !== "None" && <NumberField label="Moc efektu" min={1} max={60} value={item.abilityPower} onChange={(abilityPower) => setAttack(index, { abilityPower })} />}
                  <Select label="Animacja" value={item.effect} onChange={(e) => setAttack(index, { effect: e.target.value as Attack["effect"] })}>
                    <option value="Punch">Jeden duży cios</option>
                    <option value="Rain">Deszcz posypki</option>
                  </Select>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Heading({ name, note, canRemove, onRemove }: { name: string; note: string | null; canRemove: boolean; onRemove: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-lg font-extrabold text-white">{name || "Bez nazwy"}</h3>
      <span className="flex items-center gap-3">
        {note ? <Pill tone="info">{note}</Pill> : <Pill tone="warning">nie do zdobycia</Pill>}
        {canRemove && <Button small look="quiet" aria-label={`Usuń ${name}`} onClick={onRemove}>Usuń</Button>}
      </span>
    </div>
  );
}
