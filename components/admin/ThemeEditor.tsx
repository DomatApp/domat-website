import React from "react";
import { Button, Card, Field, Pill, Select } from "@/components/school/ui";
import { BACKDROPS, newId, type GameContent, type Theme } from "@/lib/school/game";
import { FileField } from "./FileField";
import { usesOf } from "./usesOf";

const COLOR = "[&>input]:h-[50px] [&>input]:p-1.5";

/** Motywy aplikacji: kolory, tło i muzyka. */
export function ThemeEditor({ saved, draft, onChange }: { saved: GameContent; draft: GameContent; onChange: (next: GameContent) => void }) {
  const { themes } = draft;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
          Zapisanego motywu nie można usunąć, bo uczeń może go już mieć. Kolory muszą być czytelne z białym napisem, serwer sprawdza to przy zapisie.
        </p>
        <Button
          small look="secondary"
          onClick={() => onChange({
            ...draft,
            themes: [{
              id: newId("motyw", [...themes, ...draft.outfits].map((item) => item.id)), name: "Nowy motyw", dark: "#101422", light: "#F1F5FF",
              colors: ["#7C3AED", "#C026D3", "#2563EB"], backdrop: "Stars", music: null,
            }, ...themes],
          })}
        >
          + Nowy motyw
        </Button>
      </div>
      <ul className="mt-5 space-y-4">
        {themes.map((theme, index) => {
          const set = (part: Partial<Theme>) => onChange({ ...draft, themes: themes.with(index, { ...theme, ...part }) });
          const uses = usesOf(draft, theme.id);
          return (
            <li key={theme.id}>
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-extrabold text-white">{theme.name || "Bez nazwy"}</h2>
                  <span className="flex flex-wrap items-center gap-2">
                    {uses.length > 0 ? uses.map((use) => <Pill key={use} tone="info">{use}</Pill>) : <Pill tone="warning">nie do zdobycia</Pill>}
                    {uses.length === 0 && !saved.themes.some((old) => old.id === theme.id) && (
                      <Button small look="quiet" aria-label={`Usuń ${theme.name}`} onClick={() => onChange({ ...draft, themes: themes.toSpliced(index, 1) })}>Usuń</Button>
                    )}
                  </span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label="Nazwa" maxLength={40} required value={theme.name} onChange={(e) => set({ name: e.target.value })} />
                  {theme.colors.length === 0 ? (
                    <p className="self-center text-sm text-slate-300">Ten motyw ma zwykłe kolory aplikacji, a do tego śnieg, lampki i czapkę DoMata.</p>
                  ) : (
                    <Select label="Ruchome tło" value={theme.backdrop} onChange={(e) => set({ backdrop: e.target.value as Theme["backdrop"] })}>
                      {Object.entries(BACKDROPS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </Select>
                  )}
                </div>
                {theme.colors.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
                    <Field label="Tło ciemne" type="color" className={COLOR} value={theme.dark} onChange={(e) => set({ dark: e.target.value.toUpperCase() })} />
                    <Field label="Tło jasne" type="color" className={COLOR} value={theme.light} onChange={(e) => set({ light: e.target.value.toUpperCase() })} />
                    {theme.colors.map((color, at) => (
                      <Field key={at} label={`Przycisk ${at + 1}`} type="color" className={COLOR} value={color} onChange={(e) => set({ colors: theme.colors.with(at, e.target.value.toUpperCase()) })} />
                    ))}
                    <div className="col-span-full rounded-2xl p-4" style={{ background: theme.dark }} aria-hidden>
                      <div className="rounded-xl px-4 py-3 text-center font-extrabold text-white" style={{ background: `linear-gradient(90deg, ${theme.colors.join(", ")})` }}>ROZPOCZNIJ LEKCJĘ</div>
                    </div>
                  </div>
                )}
                <div className="mt-5">
                  <FileField
                    label="Muzyka" kind="music" value={theme.music}
                    hint={`MP3 lub M4A do 3 MB, gra w kółko. ${theme.music ? "" : "Bez pliku gra melodia wbudowana w aplikację, a nowy motyw jest cichy. "}Wgrywaj tylko utwory, do których masz prawa.`}
                    onChange={(music) => set({ music })} onClear={() => set({ music: null })}
                  />
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
