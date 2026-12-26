/** Wygląd przycisku także dla linków; osobno od ui.tsx, żeby działał też w komponentach serwera. */
const LOOKS = {
  primary: "bg-gradient-to-r from-blue-600 to-pink-500 text-white shadow-lg shadow-pink-500/20 hover:opacity-95",
  secondary: "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10",
  danger: "border border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20",
  quiet: "text-slate-300 hover:bg-white/10 hover:text-white",
};

export type Look = keyof typeof LOOKS;

export const FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400";

export const buttonClass = (look: Look = "primary", small = false) =>
  `inline-flex items-center justify-center gap-2 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS} ${
    small ? "rounded-xl px-3 py-2 text-xs" : "rounded-2xl px-5 py-3 text-sm"
  } ${LOOKS[look]}`;
