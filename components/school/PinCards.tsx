"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { downloadCsv } from "@/lib/school/csv";
import type { StudentCard } from "@/lib/school/types";
import { Button, Modal, Notice } from "./ui";

const APP = "app.do-mat.pl";

/** Świeżo wylosowane PIN-y. To jedyna chwila, gdy można je zobaczyć, wydrukować i pobrać. */
export function PinCards({
  cards, className, classCode, onClose,
}: { cards: StudentCard[]; className: string; classCode: string; onClose: () => void }) {
  const [closing, setClosing] = useState(false);
  const address = `${location.host}/szkola/uczen`;

  // Zamknięcie karty przeglądarki też bezpowrotnie gubi PIN-y.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, []);

  return (
    <Modal wide title={cards.length === 1 ? "Nowy PIN" : "Karty uczniów"} onClose={() => setClosing(true)}>
      <Notice tone="warning">
        PIN-y widać tylko teraz. Wydrukuj karty albo pobierz plik, zanim zamkniesz to okno. Później możesz jedynie nadać nowy PIN.
      </Notice>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => window.print()}>Drukuj karty</Button>
        <Button
          look="secondary"
          onClick={() =>
            downloadCsv(`${className} PIN-y`, [
              ["Kod klasy", "Alias", "PIN", "Nauka", "Quiz na żywo"],
              ...cards.map((card) => [classCode, card.alias, { digits: card.pin }, APP, address]),
            ])
          }
        >
          Pobierz CSV
        </Button>
      </div>
      <ul className="mt-5 grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.id} className="flex justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <span className="font-semibold text-white">{card.alias}</span>
            <span className="font-mono font-bold tracking-widest text-pink-300">{card.pin}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        Alias to klasa i numer z dziennika, więc kartę rozdasz według listy w dzienniku. Nie zapisujemy imion, nazwisk ani e-maili uczniów.
      </p>
      <div className="mt-5 flex justify-end">
        {closing ? (
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="text-sm text-amber-200">Na pewno masz zapisane PIN-y?</span>
            <Button small look="secondary" onClick={() => setClosing(false)}>Wróć</Button>
            <Button small look="danger" onClick={onClose}>Tak, zamknij</Button>
          </div>
        ) : (
          <Button look="secondary" onClick={() => setClosing(true)}>Gotowe</Button>
        )}
      </div>

      {/* Wprost w <body>: przy druku globals.css ukrywa całą resztę strony. */}
      {createPortal(
        <div className="print-sheet" aria-hidden="true">
          {cards.map((card) => (
            <div key={card.id} className="print-card">
              <strong>DoMat · {className}</strong>
              <span>Nauka: <b>{APP}</b>, przycisk „Mam PIN od nauczyciela”</span>
              <span>Quiz na żywo: <b>{address}</b></span>
              <span>Kod klasy: <b className="print-code">{classCode}</b></span>
              <span>Alias: <b className="print-code">{card.alias}</b></span>
              <span>PIN: <b className="print-code">{card.pin}</b></span>
              <small>Nie pokazuj nikomu swojego PIN-u.</small>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </Modal>
  );
}
