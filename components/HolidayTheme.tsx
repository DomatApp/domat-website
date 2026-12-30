"use client";

import React, { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

/**
 * Motywy sezonowe strony: świąteczny (śnieg, lampki, zaspa i czapka Mikołaja),
 * a od NEW_YEAR_FIRST_DAY sylwestrowy (fajerwerki, konfetti, rok z iskier i czapeczka).
 *
 * Wyłączenie dla wszystkich: ustaw HOLIDAY_AVAILABLE na false.
 * Bez tego motyw sam znika po dniu HOLIDAY_LAST_DAY (za rok zmień obie daty).
 */
const HOLIDAY_AVAILABLE: boolean = true;
const NEW_YEAR_FIRST_DAY = { year: 2027, month: 1, day: 1 };
const HOLIDAY_LAST_DAY = { year: 2027, month: 1, day: 6 };

type Season = "christmas" | "newYear" | null;

const subscribe = () => () => {};
const seasonNow = (): Season => {
  const now = new Date();
  const { year, month, day } = HOLIDAY_LAST_DAY;
  if (!HOLIDAY_AVAILABLE || now >= new Date(year, month - 1, day + 1)) return null;
  const first = NEW_YEAR_FIRST_DAY;
  return now < new Date(first.year, first.month - 1, first.day) ? "christmas" : "newYear";
};

/** Datę sprawdza przeglądarka, bo strony są budowane raz, przy wdrożeniu. */
const useSeason = () => useSyncExternalStore(subscribe, seasonNow, () => null);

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

const PARTY = ["#FFC93C", "#FF5C8A", "#38B6FF", "#3DDC84", "#B98CFF"];

// Środek w procentach ekranu, średnica w pikselach i opóźnienie w sekundach.
const BURSTS = [
  { left: 12, top: 24, size: 220, delay: 0 },
  { left: 84, top: 18, size: 260, delay: 1.7 },
  { left: 46, top: 34, size: 200, delay: 3.4 },
  { left: 90, top: 66, size: 200, delay: 5.1 },
  { left: 8, top: 72, size: 240, delay: 6.8 },
];

/** Cząsteczki w tle strony: śnieg, a w Nowy Rok konfetti i fajerwerki. */
export function HolidayParticles() {
  const season = useSeason();
  if (!season) return null;
  const isNewYear = season === "newYear";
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
        >
          <span
            className={isNewYear ? "holiday-confetti" : "block h-full rounded-full bg-white"}
            style={isNewYear ? { background: PARTY[i % PARTY.length], rotate: `${i * 47}deg` } : undefined}
          />
        </span>
      ))}
      {isNewYear &&
        BURSTS.map(({ left, top, size, delay }, i) => (
          <svg
            key={left}
            viewBox="-50 -50 100 100"
            className="holiday-burst"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              margin: -size / 2,
              animationDelay: `${delay}s`,
            }}
            stroke={PARTY[i % PARTY.length]}
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            {Array.from({ length: 18 }, (_, spark) => (
              <path key={spark} d={spark % 2 ? "M20 0H29" : "M35 0H48"} transform={`rotate(${spark * 20})`} />
            ))}
          </svg>
        ))}
    </div>
  );
}

const YEAR = [
  ".###. .###. .###. #####",
  "#...# #...# #...# ....#",
  "....# #...# ....# ...#.",
  "...#. #...# ...#. ..#..",
  "..#.. #...# ..#.. ..#..",
  ".#... #...# .#... .#...",
  "##### .###. ##### .#...",
];

/** Na górze strony iskry co jakiś czas wybuchają i układają się w rok 2027. */
export function HolidayYear() {
  const isHome = usePathname() === "/";
  if (useSeason() !== "newYear") return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="-12 -4 24 8"
      overflow="visible"
      // Większy tylko na stronie głównej, bo gdzie indziej nad nagłówkiem jest mniej miejsca.
      className={`pointer-events-none absolute inset-x-0 top-[72px] -z-10 mx-auto h-9 ${isHome ? "sm:top-[82px] sm:h-[72px]" : ""}`}
    >
      <g className="holiday-year">
        {YEAR.flatMap((row, y) =>
          [...row].map((dot, x) =>
            dot === "#" ? (
              <g key={`${x} ${y}`} fill={PARTY[(x + y) % PARTY.length]}>
                <circle cx={x - 11} cy={y - 3} r="0.6" opacity="0.25" />
                <circle cx={x - 11} cy={y - 3} r="0.36" />
              </g>
            ) : null
          )
        )}
      </g>
    </svg>
  );
}

const BULBS = ["#FF4D5E", "#FFC93C", "#3DDC84", "#38B6FF"];

/** Lampki zwisające spod górnego paska. */
export function HolidayLights() {
  if (useSeason() !== "christmas") return null;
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
  if (useSeason() !== "christmas") return null;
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

/** Czapka Mikołaja albo sylwestrowa do rysunku donata w polu 200 na 200. */
export function HolidayHat() {
  const season = useSeason();
  if (!season) return null;
  if (season === "newYear") {
    return (
      <g transform="translate(120 25) rotate(16) scale(0.85)">
        <path d="M-34 0L0 -66L34 0Q0 12 -34 0Z" fill="#7C3AED" />
        <path d="M-25.8 -16L-15.5 -36Q0 -30 15.5 -36L25.8 -16Q0 -6 -25.8 -16Z" fill="#FFC93C" />
        <g fill="#FF5C8A" stroke="#FFE9A8" strokeWidth="3">
          <circle cy="-66" r="10" />
        </g>
      </g>
    );
  }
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
