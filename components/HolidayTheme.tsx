"use client";

import React, { useSyncExternalStore } from "react";

/**
 * Motyw świąteczny strony, taki jak w aplikacji: śnieg, lampki, zaspa i czapka.
 *
 * Wyłączenie dla wszystkich: ustaw HOLIDAY_AVAILABLE na false.
 * Bez tego motyw sam znika po dniu HOLIDAY_LAST_DAY (za rok zmień datę).
 */
const HOLIDAY_AVAILABLE: boolean = true;
const HOLIDAY_LAST_DAY = { year: 2027, month: 1, day: 6 };

const subscribe = () => () => {};
const isHoliday = () =>
  HOLIDAY_AVAILABLE &&
  new Date() <
    new Date(
      HOLIDAY_LAST_DAY.year,
      HOLIDAY_LAST_DAY.month - 1,
      HOLIDAY_LAST_DAY.day + 1
    );

/** Datę sprawdza przeglądarka, bo strony są budowane raz, przy wdrożeniu. */
const useHoliday = () => useSyncExternalStore(subscribe, isHoliday, () => false);

// Stały, równomierny rozrzut zamiast losowania.
const FLAKES = Array.from({ length: 36 }, (_, i) => {
  const part = (step: number) => (i * step) % 1;
  const depth = part(0.414);
  const duration = 26 - 12 * depth;
  return {
    left: `${part(0.618) * 100}%`,
    top: `${part(0.755) * 100}%`,
    size: 3 + 4 * depth,
    opacity: 0.35 + 0.5 * depth,
    animationDuration: `${duration}s`,
    animationDelay: `${-part(0.755) * duration}s`,
  };
});

export function HolidaySnow() {
  if (!useHoliday()) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {FLAKES.map(({ size, ...style }, i) => (
        <span
          key={i}
          // Na telefonie połowa płatków.
          className={`holiday-flake ${i % 2 ? "hidden sm:block" : ""}`}
          style={{ ...style, width: size, height: size }}
        />
      ))}
    </div>
  );
}

const BULBS = ["#FF4D5E", "#FFC93C", "#3DDC84", "#38B6FF"];

/** Lampki zwisające spod górnego paska. */
export function HolidayLights() {
  if (!useHoliday()) return null;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-full h-7 w-full"
    >
      <defs>
        <pattern id="holiday-lights" width="160" height="28" patternUnits="userSpaceOnUse">
          <path d="M0 1 Q80 23 160 1" fill="none" stroke="#2E7D4F" strokeWidth="2" />
          {BULBS.map((color, i) => {
            const f = (i + 0.5) / BULBS.length;
            const cx = f * 160;
            const cy = 1 + 44 * f * (1 - f) + 5;
            return (
              <g key={color} fill={color}>
                <circle cx={cx} cy={cy} r="8" opacity="0.25" />
                <ellipse cx={cx} cy={cy} rx="3.5" ry="5" />
              </g>
            );
          })}
        </pattern>
      </defs>
      <rect width="100%" height="28" fill="url(#holiday-lights)" />
    </svg>
  );
}

/** Zaspa leżąca na górnej krawędzi stopki. */
export function HolidayDrift() {
  if (!useHoliday()) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      className="pointer-events-none absolute bottom-full left-0 h-8 w-full sm:h-12"
      fill="#FFFFFF"
    >
      <path d="M0 48V22C150 0 280 4 430 20S720 40 860 18 1080 4 1200 20V48Z" opacity="0.35" />
      <path d="M0 48V34C160 44 300 18 470 26S760 46 900 34 1090 22 1200 36V48Z" opacity="0.9" />
    </svg>
  );
}

/** Czapka Mikołaja do rysunku donata w polu 200 na 200. */
export function SantaHat() {
  if (!useHoliday()) return null;
  return (
    <g transform="translate(126 26) rotate(22) scale(88)">
      <path
        d="M-.44 0Q-.3-.5 .1-.52Q.48-.5 .62-.12Q.44-.26 .34-.22Q.42-.1 .44 0Z"
        fill="#E02B3C"
      />
      <g fill="#FDFDFF" stroke="#9FB4D0" strokeWidth="0.02">
        <rect x="-.52" y="-.1" width="1.04" height=".2" rx=".1" />
        <circle cx=".63" cy="-.08" r=".12" />
      </g>
    </g>
  );
}
