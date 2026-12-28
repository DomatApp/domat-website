import React from "react";
import { BLUE, DayColumns, ORANGE } from "@/components/admin/DayColumns";
import { Card, Pill, type Tone } from "@/components/school/ui";
import { formatDuration, formatPercent, formatUtc } from "@/lib/school/format";
import type { AccountDetails } from "@/lib/school/types";

const STATUSES: Record<string, [string, Tone]> = {
  CORRECT: ["dobrze", "success"], PARTIALLY_CORRECT: ["częściowo", "warning"], INCORRECT: ["źle", "error"],
};

/** Co i kiedy uczeń robi w aplikacji. */
export function AccountActivity({ data }: { data: AccountDetails }) {
  const rows: [string, React.ReactNode][] = [
    ["Ostatnio w aplikacji", formatUtc(data.lastUsedAt)],
    ["Ostatnie logowanie", formatUtc(data.lastLoggedInAt)],
    ["Zalogowane urządzenia", data.devices],
    ["Odpowiedzi od początku", data.answered.toLocaleString("pl-PL")],
    ["Dobre odpowiedzi", formatPercent(data.answered ? Math.round((100 * data.correct) / data.answered) : null)],
    ["Ukończone egzaminy", data.exams],
    ["Arena", `poziom ${data.arenaLevel}, wygrane ${data.arenaWins}, przegrane ${data.arenaLosses}`],
  ];
  if (data.classes > 0) rows.push(["Klasy nauczyciela", data.classes]);
  return (
    <>
      <Card className="mt-6">
        <h2 className="text-xl font-extrabold text-white">Aktywność</h2>
        <dl className="mt-3 divide-y divide-white/5 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-slate-300">{label}</dt>
              <dd className="text-right font-bold tabular-nums text-white">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">
          <DayColumns
            title="Odpowiedzi, ostatnie 30 dni"
            dates={data.days.map((day) => day.date)}
            series={[
              { label: "dobre", color: BLUE, values: data.days.map((day) => day.correct) },
              { label: "pozostałe", color: ORANGE, values: data.days.map((day) => day.answered - day.correct) },
            ]}
          />
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="text-xl font-extrabold text-white">Ostatnie odpowiedzi</h2>
        {data.recent.length === 0 ? <p className="mt-3 text-sm text-slate-400">Ten uczeń nie rozwiązał jeszcze żadnego zadania.</p> : (
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Ostatnie odpowiedzi">
            <table className="w-full min-w-[520px] text-left text-sm text-slate-300">
              <thead className="border-b border-white/15 text-xs text-slate-400">
                <tr><th className="p-2">Kiedy</th><th className="p-2">Dział</th><th className="p-2">Wynik</th><th className="p-2 text-right">Czas</th></tr>
              </thead>
              <tbody>
                {data.recent.map((answer, index) => {
                  const [label, tone] = STATUSES[answer.status] ?? [answer.status, "muted"];
                  return (
                    <tr key={index} className="border-b border-white/5">
                      <td className="whitespace-nowrap p-2">{formatUtc(answer.at)}</td>
                      <td className="p-2">{answer.department ?? "Egzamin ósmoklasisty"}</td>
                      <td className="p-2"><Pill tone={tone}>{label}</Pill></td>
                      <td className="whitespace-nowrap p-2 text-right tabular-nums">{formatDuration(answer.seconds)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
