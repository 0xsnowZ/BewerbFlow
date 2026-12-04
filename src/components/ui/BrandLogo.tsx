"use client";

import { useId } from "react";

export type BrandMarkSurface = "obsidian" | "sage" | "paper";

interface BrandMarkProps {
  size?: number;
  surface?: BrandMarkSurface;
  className?: string;
}

/**
 * Geometric BewerbFlow emblem: folded DIN 5008 A4 sheet + signature sage approval seal.
 */
export function BrandMark({
  size = 36,
  surface = "obsidian",
  className = "",
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradBgId = `bfBg-${uid}`;
  const gradSageId = `bfSage-${uid}`;

  const isLight = surface === "paper";
  const isSage = surface === "sage";
  const cutoutFill = isLight ? "#fafaf7" : isSage ? "#bfd58f" : "#0d0d10";
  const sheetFill = isLight ? "#0d0d10" : "#fafaf7";
  const foldFill = isLight ? "#3a3a40" : "#dad6c9";
  const barFill = isLight ? "#fafaf7" : "#0d0d10";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradBgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isSage ? "#cce39b" : isLight ? "#ffffff" : "#1d1d22"} />
          <stop offset="100%" stopColor={isSage ? "#a3c267" : isLight ? "#efede8" : "#0d0d10"} />
        </linearGradient>
        <radialGradient id={gradSageId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#d7f08c" />
          <stop offset="60%" stopColor="#bfd58f" />
          <stop offset="100%" stopColor="#5c7838" />
        </radialGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="11"
        fill={`url(#${gradBgId})`}
      />
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="10.5"
        stroke={isLight ? "#dad6c9" : "#ffffff"}
        strokeOpacity={isLight ? 1 : 0.14}
      />

      {/* DIN 5008 Sheet with folded top-right dog-ear */}
      <path
        d="M11 7.5H21.2L26.5 12.8V29.5C26.5 30.6046 25.6046 31.5 24.5 31.5H11C9.89543 31.5 9 30.6046 9 29.5V9.5C9 8.39543 9.89543 7.5 11 7.5Z"
        fill={sheetFill}
      />
      <path d="M21.2 7.5V12.8H26.5L21.2 7.5Z" fill={foldFill} />

      {/* Architectural typography lines */}
      <rect x="12" y="13.5" width="7.2" height="2" rx="1" fill={barFill} fillOpacity="0.88" />
      <rect x="12" y="17.5" width="11" height="2" rx="1" fill={barFill} fillOpacity="0.3" />
      <rect x="12" y="21.5" width="7.5" height="2" rx="1" fill={barFill} fillOpacity="0.3" />

      {/* Sage Approval Seal */}
      <circle cx="27" cy="27" r="8.6" fill={cutoutFill} />
      <circle
        cx="27"
        cy="27"
        r="6.8"
        fill={isSage ? "#0d0d10" : `url(#${gradSageId})`}
      />
      <path
        d="M24 27.1L26.1 29.2L30.2 24.8"
        stroke={isSage ? "#bfd58f" : "#0d0d10"}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface BrandLogoProps {
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  hideSubtitleOnMobile?: boolean;
  showBadge?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 32, text: "text-[19px]", sub: "text-[9.5px]" },
  md: { icon: 36, text: "text-[21px]", sub: "text-[10px]" },
  lg: { icon: 46, text: "text-[28px]", sub: "text-[11px]" },
} as const;

export function BrandLogo({
  tone = "dark",
  size = "md",
  subtitle,
  hideSubtitleOnMobile = false,
  showBadge = false,
  className = "",
}: BrandLogoProps) {
  const s = SIZE_MAP[size];
  const onDarkBg = tone === "light";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark
        size={s.icon}
        surface={onDarkBg ? "paper" : "obsidian"}
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      />
      <span className="flex flex-col leading-none">
        <span className="inline-flex items-baseline gap-1.5" dir="ltr">
          <span
            className={`${s.text} font-extrabold tracking-[-0.035em] ${
              onDarkBg ? "text-[#fafaf7]" : "text-[#0d0d10]"
            }`}
          >
            Bewerb
            <span className={onDarkBg ? "font-medium text-[#bfd58f]" : "font-medium text-[#5c7838]"}>
              Flow
            </span>
          </span>
          {showBadge && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-normal ${
                onDarkBg
                  ? "bg-white/10 text-[#bfd58f]"
                  : "bg-[#bfd58f]/65 text-[#22320e]"
              }`}
            >
              DIN 5008
            </span>
          )}
        </span>
        {subtitle && (
          <span
            className={`mt-0.5 font-medium ${s.sub} ${
              hideSubtitleOnMobile ? "hidden sm:block" : ""
            } ${onDarkBg ? "text-white/60" : "text-[#5c5a54]"}`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
