import React from "react";
import { HolidayHat } from "./HolidayTheme";

interface DoMatLogoProps {
  variant?: "full" | "icon";
  className?: string;
  /** Przesunięcie źrenic w polu 200 na 200; najwyżej ok. 8. */
  look?: [x: number, y: number];
}

export const DoMatLogo: React.FC<DoMatLogoProps> = ({
  variant = "full",
  className = "h-10 w-auto",
  look = [0, 0],
}) => {
  const DonutIcon = (
    <svg
      viewBox="0 0 200 200"
      overflow="visible"
      className={variant === "icon" ? className : "h-10 w-10 shrink-0"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo DoMat"
    >
      <circle cx="100" cy="100" r="88" fill="#D59254" />
      <polygon
        points="100,16 115,34 138,24 143,47 168,48 162,72 184,84 168,103 183,123 160,132 165,156 141,154 134,177 113,165 98,184 85,164 62,175 58,151 33,152 40,128 17,118 33,99 18,79 41,70 36,46 60,48 67,25 88,36"
        fill="#FF5AC8"
      />
      <circle cx="100" cy="100" r="27" fill="#0B1120" />

      <rect x="64" y="42" width="12" height="3.5" rx="1.7" transform="rotate(28 64 42)" fill="#38BDF8" />
      <rect x="135" y="68" width="12" height="3.5" rx="1.7" transform="rotate(-25 135 68)" fill="#38BDF8" />
      <rect x="42" y="108" width="12" height="3.5" rx="1.7" transform="rotate(-18 42 108)" fill="#38BDF8" />
      <rect x="128" y="146" width="12" height="3.5" rx="1.7" transform="rotate(35 128 146)" fill="#38BDF8" />

      <g transform="translate(86, 36) rotate(15)" fill="#EF4444">
        <rect x="4" y="0" width="3" height="11" rx="1.5" />
        <rect x="0" y="4" width="11" height="3" rx="1.5" />
      </g>
      <g transform="translate(152, 92) rotate(-20)" fill="#EF4444">
        <rect x="4" y="0" width="3" height="11" rx="1.5" />
        <rect x="0" y="4" width="11" height="3" rx="1.5" />
      </g>
      <g transform="translate(56, 134) rotate(25)" fill="#EF4444">
        <rect x="4" y="0" width="3" height="11" rx="1.5" />
        <rect x="0" y="4" width="11" height="3" rx="1.5" />
      </g>

      <g transform="translate(38, 118) rotate(-12)" fill="#FACC15">
        <rect x="0" y="0" width="11" height="2.8" rx="1.4" />
        <rect x="0" y="5" width="11" height="2.8" rx="1.4" />
      </g>
      <g transform="translate(142, 118) rotate(10)" fill="#FACC15">
        <rect x="0" y="0" width="11" height="2.8" rx="1.4" />
        <rect x="0" y="5" width="11" height="2.8" rx="1.4" />
      </g>
      <g transform="translate(88, 156) rotate(-8)" fill="#FACC15">
        <rect x="0" y="0" width="11" height="2.8" rx="1.4" />
        <rect x="0" y="5" width="11" height="2.8" rx="1.4" />
      </g>

      <g transform="translate(36, 92) rotate(15)" fill="#22C55E">
        <circle cx="5.5" cy="1.5" r="1.5" />
        <rect x="0" y="4.5" width="11" height="2.5" rx="1.2" />
        <circle cx="5.5" cy="9.5" r="1.5" />
      </g>
      <g transform="translate(106, 148) rotate(-20)" fill="#22C55E">
        <circle cx="5.5" cy="1.5" r="1.5" />
        <rect x="0" y="4.5" width="11" height="2.5" rx="1.2" />
        <circle cx="5.5" cy="9.5" r="1.5" />
      </g>

      <text x="134" y="138" fill="#7E22CE" fontSize="14" fontWeight="bold" transform="rotate(-15 134 138)">
        ≤
      </text>
      <text x="48" y="148" fill="#7E22CE" fontSize="13" fontWeight="bold" transform="rotate(20 48 148)">
        ≤
      </text>

      <circle cx="67" cy="66" r="17" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="133" cy="66" r="17" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
      <g fill="#090D16" className="transition-transform duration-300" style={{ transform: `translate(${look[0]}px, ${look[1]}px)` }}>
        <circle cx="67" cy="66" r="7.5" />
        <circle cx="133" cy="66" r="7.5" />
      </g>
      <HolidayHat />
    </svg>
  );

  if (variant === "icon") return DonutIcon;

  return (
    <div className={`inline-flex items-center gap-1 select-none ${className}`}>
      <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FF5AC8]">
        D
      </span>
      {DonutIcon}
      <span className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#FF5AC8] bg-clip-text text-transparent">
        MAT
      </span>
    </div>
  );
};
