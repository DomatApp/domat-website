"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { buttonClass, FOCUS, type Look } from "./buttonClass";

/** Elementy paneli szkolnych w stylu reszty strony: ciemne karty, cienka jasna ramka i gradient marki. */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  look?: Look;
  small?: boolean;
};

export function Button({ look, small, className = "", type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={`${buttonClass(look, small)} ${className}`} {...rest} />;
}

const INPUT = `w-full rounded-xl border border-white/15 bg-slate-950/60 px-4 py-3 text-base text-white placeholder:text-slate-500 ${FOCUS}`;

export function Field({
  label, hint, className = "", ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: React.ReactNode }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-200">{label}</label>
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={INPUT} {...rest} />
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-slate-400">{hint}</p>}
    </div>
  );
}

export function Select({
  label, className = "", children, ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-200">{label}</label>
      <select id={id} className={`${INPUT} [&>option]:bg-slate-900`} {...rest}>{children}</select>
    </div>
  );
}

export function Card({ className = "", ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-xl ${className}`} {...rest} />;
}

const TONES = {
  info: "border-blue-500/30 bg-blue-500/10 text-blue-200",
  error: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  warning: "border-amber-500/40 bg-amber-500/10 text-amber-200",
  muted: "border-white/15 bg-white/5 text-slate-300",
};

export type Tone = keyof typeof TONES;

export function Notice({ tone = "info", className = "", children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : undefined} className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${TONES[tone]} ${className}`}>
      {children}
    </div>
  );
}

export function Pill({ tone = "muted", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

export function Loading({ error, retry }: { error?: string | null; retry?: () => void }) {
  if (error) {
    return (
      <Notice tone="error">
        <p>{error}</p>
        {retry && <Button small look="secondary" className="mt-3" onClick={retry}>Spróbuj ponownie</Button>}
      </Notice>
    );
  }
  return <p role="status" className="py-16 text-center text-sm text-slate-400">Wczytuję…</p>;
}

/** Okno na natywnym <dialog>: sam pilnuje fokusu i klawisza Esc. */
export function Modal({
  title, onClose, wide = false, locked = false, children,
}: { title: string; onClose: () => void; wide?: boolean; locked?: boolean; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!locked) onClose();
      }}
      className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border border-white/15 bg-[#0F172A] p-6 text-slate-100 shadow-2xl backdrop:bg-black/70 ${
        wide ? "max-w-3xl" : "max-w-lg"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-xl font-extrabold text-white">{title}</h2>
        {!locked && (
          <button type="button" onClick={onClose} aria-label="Zamknij" className={`-m-2 rounded-xl p-2 text-xl leading-none text-slate-400 hover:text-white ${FOCUS}`}>
            ×
          </button>
        )}
      </div>
      {children}
    </dialog>
  );
}

/** Pytanie przed czymś, czego nie da się cofnąć. */
export function Confirm({
  title, action, onConfirm, onClose, children,
}: { title: string; action: string; onConfirm: () => Promise<void>; onClose: () => void; children: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose} locked={busy}>
      <div className="text-sm leading-relaxed text-slate-300">{children}</div>
      <div className="mt-6 flex justify-end gap-3">
        <Button look="secondary" disabled={busy} onClick={onClose}>Anuluj</Button>
        <Button
          look="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            setBusy(false);
          }}
        >
          {action}
        </Button>
      </div>
    </Modal>
  );
}

export function CopyButton({ text, label = "Kopiuj" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <Button
      small
      look="secondary"
      onClick={async () => {
        const copied = await navigator.clipboard.writeText(text).then(() => true, () => false);
        setState(copied ? "copied" : "failed");
        setTimeout(() => setState("idle"), 2000);
      }}
    >
      <span aria-live="polite">{state === "copied" ? "Skopiowano ✓" : state === "failed" ? "Zaznacz i skopiuj ręcznie" : label}</span>
    </Button>
  );
}

/** Pasek postępu albo upływającego czasu. */
export function Bar({ value, label, className = "" }: { value: number; label: string; className?: string }) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}
      className={`h-2 overflow-hidden rounded-full bg-white/10 ${className}`}
    >
      <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-pink-500 transition-[width] duration-200" style={{ width: `${percent}%` }} />
    </div>
  );
}
