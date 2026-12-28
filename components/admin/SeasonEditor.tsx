"use client";

import React, { useState } from "react";
import { Button, Card, Field, Notice, Pill, Select } from "@/components/school/ui";
import { formatDate } from "@/lib/school/format";
import {
  DRAWINGS, MAX_LEVEL, MAX_SPRINKLES, newId, nextDay, QUESTS, questType,
  type GameContent, type GameResponse, type Quest, type Reward, type Season,
} from "@/lib/school/game";
import { NumberField } from "./NumberField";

const ROW = "grid items-end gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4 sm:grid-cols-[minmax(0,1fr)_6rem_6rem_auto]";

/** Podmienia jeden element listy, a bez następcy usuwa go. */
const replace = <T,>(list: T[], index: number, next?: T) => (next ? list.with(index, next) : list.toSpliced(index, 1));

export function SeasonEditor({
  data, draft, onChange,
}: { data: GameResponse; draft: GameContent; onChange: (next: GameContent) => void }) {
  const [openId, setOpenId] = useState(data.content.seasons[data.startedSeasons - 1].id);
  const { seasons } = draft;
  // Odrzucenie zmian mogło usunąć otwarty sezon.
  const index = Math.max(0, seasons.findIndex((season) => season.id === openId));
  const season = seasons[index];
  const isStarted = index < data.startedSeasons;
  const next = seasons[index + 1];
  const tomorrow = nextDay(data.today);

  const update = (part: Partial<Season>) => onChange({ ...draft, seasons: seasons.with(index, { ...season, ...part }) });
  const status = (at: number) => (at >= data.startedSeasons ? "zaplanowany" : at === data.startedSeasons - 1 ? "trwa" : "zakończony");

  const add = () => {
    const last = seasons[seasons.length - 1];
    const afterLast = nextDay(last.startsOn, 90);
    const id = Math.max(...seasons.map((item) => item.id)) + 1;
    onChange({
      ...draft,
      seasons: [...seasons, { id, name: `Sezon ${id}`, startsOn: afterLast > tomorrow ? afterLast : tomorrow, quests: last.quests, rewards: [], sprinklesPerLevel: 0 }],
    });
    setOpenId(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {seasons.map((item, at) => (
          <Button key={item.id} small look={at === index ? "primary" : "secondary"} aria-pressed={at === index} onClick={() => setOpenId(item.id)}>
            {item.name || "Bez nazwy"} · {status(at)}
          </Button>
        ))}
        <Button small look="secondary" onClick={add}>+ Nowy sezon</Button>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-white">{season.name || "Bez nazwy"}</h2>
          {isStarted
            ? <Pill tone="success">{status(index)}</Pill>
            : <Button small look="danger" onClick={() => onChange({ ...draft, seasons: seasons.toSpliced(index, 1) })}>Usuń sezon</Button>}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Nazwa" maxLength={40} required value={season.name} onChange={(e) => update({ name: e.target.value })} />
          <Field
            label="Początek" type="date" className="[&>input]:[color-scheme:dark]" required disabled={isStarted} min={isStarted ? undefined : tomorrow} value={season.startsOn}
            onChange={(e) => update({ startsOn: e.target.value })}
            hint={next ? `Kończy się, gdy ruszy „${next.name}”${next.startsOn ? `, ${formatDate(next.startsOn)}` : ""}.` : "Trwa, dopóki nie zaczniesz następnego sezonu."}
          />
        </div>
        <Notice tone={isStarted ? "warning" : "info"} className="mt-5">
          {isStarted
            ? "Uczniowie już grają w tym sezonie. Możesz dodawać nagrody i zadania, ale nagrody nie można usunąć, zmniejszyć ani przenieść na wyższy poziom, żeby nikt nie stracił zdobytej."
            : "W dniu startu każdy uczeń zaczyna od poziomu 0. Zdobyte nagrody, posypka i punkty zostają."}
        </Notice>
      </Card>

      <Rewards
        key={`rewards-${season.id}`} season={season} draft={draft}
        started={isStarted ? data.content.seasons[index].rewards : []}
        onChange={(rewards) => update({ rewards })}
      />
      <Quests key={`quests-${season.id}`} quests={season.quests} onChange={(quests) => update({ quests })} />
    </div>
  );
}

function Rewards({
  season, draft, started, onChange,
}: { season: Season; draft: GameContent; started: Reward[]; onChange: (rewards: Reward[]) => void }) {
  const { rewards } = season;
  const [choice, setChoice] = useState("icing");
  const has = (reward: Pick<Reward, "id" | "place">) => rewards.some((item) => item.id === reward.id && item.place === reward.place);
  const options: Omit<Reward, "level">[] = [
    ...DRAWINGS.map((item) => ({ ...item, color: null })),
    ...draft.attacks.map((item) => ({ id: item.id, name: item.name, place: "Attack" as const, color: null })),
    ...draft.characters.slice(1).map((item) => ({ id: item.id, name: item.name, place: "Character" as const, color: null })),
  ].filter((item) => !has(item));
  const shown = (reward: Reward) =>
    (reward.place === "Attack" ? draft.attacks : reward.place === "Character" ? draft.characters : []).find((item) => item.id === reward.id)?.name ?? reward.name;

  const add = () => {
    const level = Math.min(MAX_LEVEL, Math.max(0, ...rewards.map((item) => item.level).filter(Number.isFinite)) + 1);
    const taken = draft.seasons.flatMap((item) => item.rewards.map((reward) => reward.id)).concat(DRAWINGS.map((item) => item.id));
    if (choice === "icing") onChange([...rewards, { id: newId("polewa", taken), level, name: "Nowa polewa", place: "Icing", color: "#7C3AED" }]);
    else if (choice === "title") onChange([...rewards, { id: newId("tytul", taken), level, name: "Nowy tytuł", place: "Title", color: null }]);
    else if (choice === "sprinkles") onChange([...rewards, { id: newId("posypka", taken), level, name: "Posypka", place: "Sprinkles", color: null, amount: 20 }]);
    else {
      const option = options.find((item) => `${item.place}/${item.id}` === choice);
      if (option) onChange([...rewards, { ...option, level }]);
      setChoice("icing");
    }
  };
  const group = (label: string, wanted: (item: Omit<Reward, "level">) => boolean) => {
    const items = options.filter(wanted);
    return items.length > 0 && (
      <optgroup label={label} className="bg-slate-900">
        {items.map((item) => <option key={`${item.place}/${item.id}`} value={`${item.place}/${item.id}`}>{item.name}</option>)}
      </optgroup>
    );
  };

  return (
    <Card>
      <h2 className="text-xl font-extrabold text-white">Nagrody</h2>
      <p className="mt-1 text-sm text-slate-300">Sezon ma {MAX_LEVEL} poziomów. Na jednym poziomie może być kilka nagród.{season.sprinklesPerLevel > 0 && ` Każdy poziom daje też ${season.sprinklesPerLevel} posypki.`}</p>
      <ul className="mt-5 space-y-3">
        {rewards.map((reward, index) => {
          const before = started.find((item) => item.id === reward.id && item.place === reward.place);
          const set = (part: Partial<Reward>) => onChange(replace(rewards, index, { ...reward, ...part }));
          const isOwn = reward.place === "Icing" || reward.place === "Title";
          return (
            <li key={`${reward.place}/${reward.id}`} className={ROW}>
              {isOwn ? (
                <Field label={reward.place === "Icing" ? "Polewa" : "Tytuł w Arenie"} maxLength={40} required value={reward.name} onChange={(e) => set({ name: e.target.value })} />
              ) : (
                <p className="pb-3">
                  <span className="block text-sm text-slate-400">{reward.place === "Attack" ? "Atak" : reward.place === "Character" ? "Postać" : reward.place === "Theme" ? "Motyw aplikacji" : reward.place === "Sprinkles" ? "Do wydania w sklepie" : "Ubranie"}</span>
                  <span className="font-bold text-white">{shown(reward)}</span>
                </p>
              )}
              {reward.place === "Icing"
                ? <Field label="Kolor" type="color" className="[&>input]:h-[50px] [&>input]:p-1.5" value={reward.color ?? "#000000"} onChange={(e) => set({ color: e.target.value.toUpperCase() })} />
                : reward.place === "Sprinkles"
                  ? <NumberField label="Ile" min={before?.amount ?? 1} max={MAX_SPRINKLES} value={reward.amount ?? 0} onChange={(amount) => set({ amount })} />
                  : <span className="hidden sm:block" />}
              <NumberField label="Poziom" min={1} max={before?.level ?? MAX_LEVEL} value={reward.level} onChange={(level) => set({ level })} />
              {before
                ? <span className="hidden w-16 sm:block" />
                : <Button small look="quiet" className="mb-1.5 w-16" aria-label={`Usuń nagrodę ${shown(reward)}`} onClick={() => onChange(replace(rewards, index))}>Usuń</Button>}
            </li>
          );
        })}
      </ul>
      {rewards.length === 0 && <p className="mt-5 text-sm text-slate-400">Ten sezon nie ma jeszcze nagród.</p>}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <Select label="Dodaj nagrodę" className="flex-1" value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="icing">Nowa polewa w wybranym kolorze</option>
          <option value="title">Nowy tytuł w Arenie</option>
          <option value="sprinkles">Posypka</option>
          {group("Postacie", (item) => item.place === "Character")}
          {group("Ataki", (item) => item.place === "Attack")}
          {group("Motywy aplikacji", (item) => item.place === "Theme")}
          {group("Ubrania", (item) => item.place !== "Attack" && item.place !== "Character" && item.place !== "Theme")}
        </Select>
        <Button look="secondary" onClick={add}>Dodaj</Button>
      </div>
    </Card>
  );
}

function Quests({ quests, onChange }: { quests: Quest[]; onChange: (quests: Quest[]) => void }) {
  const [type, setType] = useState("practice");
  return (
    <Card>
      <h2 className="text-xl font-extrabold text-white">Zadania</h2>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-300">
        Uczeń ma naraz trzy małe zadania i jedno duże. Gdy dodasz kilka zadań tego samego rodzaju, zmieniają się co dzień. Rozpoczęte zadania zostają uczniom takie, jakie były.
      </p>
      <ul className="mt-5 space-y-3">
        {quests.map((quest, index) => {
          const about = questType(quest);
          const set = (part: Partial<Quest>) => onChange(replace(quests, index, { ...quest, ...part }));
          return (
            <li key={index} className={ROW}>
              {about.ownTitle ? (
                <Field
                  label={about.label} placeholder="Nazwa zwykła" maxLength={80} value={quest.title ?? ""}
                  onChange={(e) => set({ title: e.target.value || null })} hint={about.hint}
                />
              ) : (
                <p className="pb-1 sm:self-center">
                  <span className="block text-sm font-semibold text-slate-200">{about.label}</span>
                  <span className="text-xs text-slate-400">{about.hint}</span>
                </p>
              )}
              {quest.kind === "MasterSkill" || quest.kind === "FinishTopic"
                ? <span className="hidden sm:block" />
                : <NumberField label="Ile" className="sm:self-start" min={1} max={200} value={quest.goal} onChange={(goal) => set({ goal })} />}
              <NumberField label="Punkty" className="sm:self-start" min={1} max={100} value={quest.points} onChange={(points) => set({ points })} />
              <Button small look="quiet" className="w-16 sm:mt-9 sm:self-start" aria-label={`Usuń zadanie ${quest.title ?? about.label}`} onClick={() => onChange(replace(quests, index))}>Usuń</Button>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <Select label="Dodaj zadanie" className="flex-1" value={type} onChange={(e) => setType(e.target.value)}>
          {Object.entries(QUESTS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
        </Select>
        <Button
          look="secondary"
          onClick={() => {
            const { kind, isBig, goal, points } = QUESTS[type];
            onChange([...quests, { kind, isBig, goal, points, title: null }]);
          }}
        >
          Dodaj
        </Button>
      </div>
    </Card>
  );
}
