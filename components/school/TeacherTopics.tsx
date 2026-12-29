"use client";

import React, { useState } from "react";
import { api, useAction, useApi } from "@/lib/school/api";
import { plural } from "@/lib/school/format";
import type { Department, TeacherTopic, TopicChoice } from "@/lib/school/types";
import { FOCUS } from "./buttonClass";
import { Button, Loading, Modal, Notice } from "./ui";

/** Tematy dodane przez nauczyciela: lista i okno wyboru wyglądające jak wybór tematów w aplikacji DoMat. */

/** Tyle samo co w API (TeacherTopic.MaxPerList). */
const MAX_TOPICS = 20;

/** Gradient z aplikacji: ThemeController.domatGradient. */
const DOMAT = "bg-gradient-to-r from-[#FF52A8] via-[#9B4DFF] to-[#29B6F6]";

const keyOf = ({ department, topic }: TopicChoice) => JSON.stringify([department, topic]);

/** Tematy całej klasy albo jednego ucznia, gdy podano `studentId`. Listę zmienia też profil ucznia i klasy. */
export function useTeacherTopics(classId: string, studentId?: string) {
  const path = `school/classes/${encodeURIComponent(classId)}/topics`;
  const { data, error, reload } = useApi<TeacherTopic[]>(path);
  const { busy, error: problem, run } = useAction();
  /** `null`, dopóki lista się nie wczyta. */
  const own = data?.filter((item) => item.studentId === (studentId ?? null)) ?? null;
  const known = new Set(own?.map((item) => keyOf({ department: item.departmentId, topic: item.topic })));
  return {
    own, error, reload, busy, problem, forStudent: studentId !== undefined,
    ofClass: studentId ? data?.filter((item) => item.studentId === null) ?? [] : [],
    has: (choice: TopicChoice) => known.has(keyOf(choice)),
    add: (topics: TopicChoice[], onAdded?: () => void) => run(async () => {
      await api("POST", path, { studentId, topics });
      onAdded?.();
      await reload();
    }),
    remove: (id: string) => run(async () => {
      await api("DELETE", `school/topics/${id}`);
      await reload();
    }),
  };
}

export type ClassTopics = ReturnType<typeof useTeacherTopics>;

export function TeacherTopics({ topics, grade, readOnly }: { topics: ClassTopics; grade: number; readOnly: boolean }) {
  const { own, ofClass, forStudent, busy, problem } = topics;
  const [choosing, setChoosing] = useState(false);
  if (!own) return <Loading error={topics.error} retry={topics.reload} />;
  return (
    <>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Co drugie zadanie w lekcji i w Arenie będzie z tych tematów, a pozostałe z tego, co {forStudent ? "uczeń wybierze sam" : "uczniowie wybiorą sami"}.
      </p>
      {ofClass.length > 0 && <p className="mt-2 text-sm text-slate-300">Z całej klasy: {ofClass.map((item) => item.topic).join(", ")}</p>}
      {own.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {own.map((item) => (
            <li key={item.id} className={`rounded-2xl p-0.5 ${DOMAT}`}>
              <div className="flex h-full items-center gap-3 rounded-[14px] bg-[#191D2B] py-2 pl-4 pr-2">
                <span className="text-sm font-bold text-white">{item.topic}<span className="block text-xs font-normal text-slate-400">{item.department}</span></span>
                {!readOnly && (
                  <button
                    type="button" disabled={busy} aria-label={`Usuń temat ${item.topic}`}
                    onClick={() => void topics.remove(item.id)}
                    className={`rounded-xl px-3 py-2 text-lg leading-none text-slate-400 hover:text-white disabled:opacity-50 ${FOCUS}`}
                  >
                    ×
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {problem && <Notice tone="error" className="mt-4">{problem}</Notice>}
      {!readOnly && <Button small look="secondary" className="mt-4" onClick={() => setChoosing(true)}>Dodaj tematy</Button>}
      {choosing && <TopicPicker topics={topics} grade={grade} onClose={() => setChoosing(false)} />}
    </>
  );
}

function TopicPicker({ topics, grade, onClose }: { topics: ClassTopics; grade: number; onClose: () => void }) {
  const { data, error, reload } = useApi<Department[]>(`school/departments?grade=${grade}`);
  const { busy, problem } = topics;
  const [opened, setOpened] = useState<string | null>(null);
  const [chosen, setChosen] = useState<TopicChoice[]>([]);
  const isChosen = (choice: TopicChoice) => chosen.some((item) => keyOf(item) === keyOf(choice));
  const isFull = (topics.own?.length ?? 0) + chosen.length >= MAX_TOPICS;
  const department = data?.find((item) => item.id === opened);

  return (
    <Modal wide title={topics.forStudent ? "Tematy dla ucznia" : "Tematy dla klasy"} onClose={onClose} locked={busy}>
      {!data ? <Loading error={error} retry={reload} /> : (
        <>
          {department ? (
            <>
              <Button small look="quiet" onClick={() => setOpened(null)}>← Wszystkie działy</Button>
              <h3 className="mt-3 text-xl font-black uppercase tracking-wide text-white">{department.name}</h3>
              <ul className="mt-4 space-y-2">
                {department.topics.map((topic, index) => {
                  const choice = { department: department.id, topic };
                  const isAdded = topics.has(choice);
                  const checked = isAdded || isChosen(choice);
                  return (
                    <li key={topic} className={`rounded-2xl p-0.5 ${checked ? DOMAT : ""}`}>
                      <label className={`flex items-center gap-3 rounded-[14px] bg-[#191D2B] px-3 py-3 focus-within:ring-2 focus-within:ring-pink-400 ${isAdded ? "opacity-70" : "cursor-pointer hover:bg-[#222738]"}`}>
                        <span aria-hidden className={`rounded-[10px] px-2 py-1 text-sm font-extrabold text-white ${DOMAT}`}>{index + 1}</span>
                        <span className="flex-1 text-sm font-extrabold uppercase tracking-wide text-white">
                          {topic}
                          {isAdded && <span className="block text-xs font-normal normal-case text-slate-300">Już dodany</span>}
                        </span>
                        <input
                          type="checkbox" checked={checked} disabled={isAdded || (isFull && !checked)}
                          onChange={() => setChosen(checked ? chosen.filter((item) => keyOf(item) !== keyOf(choice)) : [...chosen, choice])}
                          className="h-5 w-5 accent-[#FF52A8] focus:outline-none"
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {data.filter((item) => item.topics.length > 0).map((item) => {
                const count = chosen.filter((choice) => choice.department === item.id).length;
                return (
                  <li key={item.id} className={`rounded-[18px] p-[3px] ${DOMAT}`}>
                    <button
                      type="button" onClick={() => setOpened(item.id)}
                      className={`flex h-full w-full items-center justify-between gap-3 rounded-[15px] bg-[#191D2B] px-4 py-4 text-left hover:bg-[#222738] ${FOCUS}`}
                    >
                      <span className="text-sm font-extrabold uppercase tracking-wide text-white">
                        {item.name}
                        <span className="mt-1 block text-xs font-normal normal-case tracking-normal text-slate-300">
                          {plural(item.topics.length, "temat", "tematy", "tematów")}{count > 0 && ` · wybrane: ${count}`}
                        </span>
                      </span>
                      <span aria-hidden className="text-2xl leading-none text-white">›</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {isFull && <Notice className="mt-4">Na liście może być najwyżej {MAX_TOPICS} tematów.</Notice>}
          {problem && <Notice tone="error" className="mt-4">{problem}</Notice>}
          <Button
            className="sticky bottom-0 mt-6 w-full" disabled={busy || chosen.length === 0}
            onClick={() => void topics.add(chosen, onClose)}
          >
            {busy ? "Dodaję…" : chosen.length === 0 ? "Wybierz tematy" : `Dodaj ${plural(chosen.length, "temat", "tematy", "tematów")}`}
          </Button>
        </>
      )}
    </Modal>
  );
}
