import React, { useId } from "react";
import { Button, Notice } from "@/components/school/ui";
import { ApiError, api, useAction } from "@/lib/school/api";

const KINDS = {
  image: { accept: "image/png,image/webp", max: 1, choose: "Wgraj obrazek" },
  music: { accept: "audio/mpeg,audio/mp4,.mp3,.m4a", max: 3, choose: "Wgraj muzykę" },
};

export const fileUrl = (id: string) => `/api/files/${id}`;

/** Wysyła plik od razu, a uczniowie zobaczą go po zapisaniu całej strony. */
export function FileField({
  label, kind, value, hint, onChange, onClear, clearText = "Usuń plik",
}: { label: string; kind: keyof typeof KINDS; value: string | null; hint: React.ReactNode; onChange: (id: string) => void; onClear?: () => void; clearText?: string }) {
  const id = useId();
  const { busy, error, run } = useAction();
  const { accept, max, choose } = KINDS[kind];

  const upload = (file: File) => run(async () => {
    if (file.size > max * 1024 * 1024) throw new ApiError(400, `Plik jest za duży, może mieć najwyżej ${max} MB.`);
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
      reader.onerror = () => reject(new ApiError(0, "Nie udało się odczytać pliku."));
      reader.readAsDataURL(file);
    });
    onChange((await api<{ id: string }>("POST", "admin/game/files", { data })).id);
  });

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-200">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value && kind === "music" && <audio controls preload="none" src={fileUrl(value)} className="h-10 max-w-full" />}
        <input
          id={id} type="file" accept={accept} disabled={busy} aria-describedby={`${id}-hint`} title={choose}
          className="max-w-full text-sm text-slate-300 file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-white/10 file:px-4 file:py-2.5 file:font-bold file:text-white hover:file:bg-white/20"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
        {busy && <span role="status" className="text-sm text-slate-300">Wysyłam…</span>}
        {value && onClear && <Button small look="quiet" onClick={onClear}>{clearText}</Button>}
      </div>
      <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-slate-400">{hint}</p>
      {error && <Notice tone="error" className="mt-3">{error}</Notice>}
    </div>
  );
}
