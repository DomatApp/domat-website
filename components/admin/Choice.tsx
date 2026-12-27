"use client";

/** Wybór jednej z kilku możliwości, na przykład okresu. */
export function Choice<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([option, name]) => (
        <button
          key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}
          className={`rounded-full border px-4 py-2 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
            value === option ? "border-pink-500/50 bg-pink-500/15 text-pink-200" : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
