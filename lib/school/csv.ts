export interface Digits {
  digits: string;
}

/** Zapisuje plik CSV, który polski Excel otwiera od razu w kolumnach i z polskimi znakami. */
export function downloadCsv(name: string, rows: (string | number | Digits)[][]) {
  const cell = (value: string | number | Digits) => {
    // Kod z cyfr zapisany jako tekst: arkusz uciąłby zera na początku.
    if (typeof value === "object") return `"=""${value.digits.replace(/\D/g, "")}"""`;
    let text = String(value);
    // Tekst zaczynający się tak jak formuła arkusz mógłby wykonać.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const content = `\uFEFF${rows.map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  link.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
