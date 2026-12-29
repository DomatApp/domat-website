"use client";

import React, { useState } from "react";
import type { ClassTopics } from "./TeacherTopics";
import { Button, Notice } from "./ui";

export interface ProfileTopic {
  /** Id działu; razem z nazwą wskazuje temat. */
  department: string;
  name: string;
  /** Dopisek pod nazwą, na przykład dział. */
  note: string;
  value?: string;
}

export interface Profile {
  weak: ProfileTopic[];
  strong: ProfileTopic[];
  unknown: ProfileTopic[];
}

const COLUMNS: { key: keyof Profile; title: string; about: string; empty: string; look: string }[] = [
  { key: "weak", title: "Braki", about: "Algorytm przypuszcza, że większość zadań poszłaby źle.", empty: "Nie widać braków.", look: "border-rose-500/40 text-rose-200" },
  { key: "strong", title: "Mocne strony", about: "Tematy opanowane.", empty: "Nie ma jeszcze opanowanych tematów.", look: "border-emerald-500/40 text-emerald-200" },
  { key: "unknown", title: "Nie wiadomo", about: "Za mało zadań, żeby coś powiedzieć.", empty: "W każdym temacie jest dość zadań.", look: "border-white/20 text-slate-200" },
];
const SHOWN = 6;

/** Braki, mocne strony i tematy bez oceny: tak samo dla ucznia i dla klasy. */
export function TopicProfile({ profile, topics }: { profile: Profile; topics?: ClassTopics }) {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map(({ key, ...column }) => <Column key={key} {...column} topics={profile[key]} added={topics} />)}
      </div>
      {topics?.problem && <Notice tone="error" className="mt-4">{topics.problem}</Notice>}
    </>
  );
}

function Column({ title, about, empty, look, topics, added }: Omit<(typeof COLUMNS)[number], "key"> & { topics: ProfileTopic[]; added?: ClassTopics }) {
  const [all, setAll] = useState(false);
  return (
    <section className={`rounded-2xl border bg-white/5 p-4 ${look}`}>
      <h4 className="text-sm font-bold">{title} ({topics.length})</h4>
      <p className="mt-1 text-xs text-slate-400">{topics.length ? about : empty}</p>
      <ul className="mt-3 space-y-2 text-sm">
        {(all ? topics : topics.slice(0, SHOWN)).map((topic) => (
          <li key={`${topic.department} ${topic.name}`} className="flex justify-between gap-3">
            <span className="text-white">{topic.name}<span className="block text-xs text-slate-400">{topic.note}</span></span>
            <span className="flex shrink-0 flex-col items-end gap-1 text-xs text-slate-300">
              {topic.value}
              {added?.own && (added.has({ department: topic.department, topic: topic.name }) ? "Dodany" : (
                <Button
                  small look="secondary" disabled={added.busy} aria-label={`Dodaj temat ${topic.name}`}
                  onClick={() => void added.add([{ department: topic.department, topic: topic.name }])}
                >
                  Dodaj
                </Button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {topics.length > SHOWN && (
        <Button small look="quiet" className="mt-2" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Zwiń" : "Pokaż wszystkie"}</Button>
      )}
    </section>
  );
}
