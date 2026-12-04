"use client";

import { useId } from "react";

export type BrandMarkSurface = "bare" | "obsidian" | "sage" | "paper";

interface BrandMarkProps {
  size?: number;
  surface?: BrandMarkSurface;
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Bespoke BewerbFlow BF monogram logo: architectural obsidian 'B' & chamfered 'F'
 * interlocked with a multi-faceted folded sage origami paper wing.
 */
export function BrandMark({
  size = 36,
  surface = "bare",
  tone = "dark",
  className = "",
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradBgId = `bfBg-${uid}`;
  const gradWingId = `bfWing-${uid}`;

  const onDarkContainer = surface === "obsidian" || (surface === "bare" && tone === "light");
  const primaryFill = onDarkContainer ? "#fafaf7" : "#0d0d10";
  const wingShadow = "#556e32";
  const wingMid = "#83a356";

  const showTile = surface !== "bare";
  const tileBorderStroke = surface === "paper" ? "#dad6c9" : "#ffffff";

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
          <stop
            offset="0%"
            stopColor={surface === "sage" ? "#d0e69e" : surface === "paper" ? "#ffffff" : "#1d1d22"}
          />
          <stop
            offset="100%"
            stopColor={surface === "sage" ? "#a9c96c" : surface === "paper" ? "#efede8" : "#0d0d10"}
          />
        </linearGradient>
        <linearGradient id={gradWingId} x1="20" y1="20" x2="35" y2="6.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a7c470" />
          <stop offset="55%" stopColor="#bfd58f" />
          <stop offset="100%" stopColor="#d4ea9f" />
        </linearGradient>
      </defs>

      {showTile && (
        <>
          <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#${gradBgId})`} />
          <rect
            x="1.5"
            y="1.5"
            width="37"
            height="37"
            rx="10.5"
            stroke={tileBorderStroke}
            strokeOpacity={surface === "paper" ? 1 : 0.14}
          />
        </>
      )}

      <g transform={showTile ? "translate(20,20) scale(0.76) translate(-20,-20)" : undefined}>
        {/* Architectural B letterform with crisp D-counters */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M5.5 6.5H13.0C17.0 6.5 19.0 8.8 19.0 12.2C19.0 14.9 17.8 16.6 16.3 17.6C18.3 18.8 19.7 20.9 19.7 24.3C19.7 29.9 16.9 33.5 12.5 33.5H5.5V6.5ZM10.1 10.6V16.1H12.5C14.2 10.6 14.9 11.7 14.9 13.3C14.9 15.0 14.2 16.1 12.5 16.1H10.1ZM10.1 21.3V28.9H13.1C15.1 28.9 15.8 27.4 15.8 25.1C15.8 22.8 15.0 21.3 13.1 21.3H10.1Z"
          fill={primaryFill}
        />

        {/* Lower F stem & chamfered arm */}
        <path
          d="M20.2 20.8H32.2L28.4 25.0H24.8V29.0L20.2 33.5V20.8Z"
          fill={primaryFill}
        />

        {/* Folded 3-facet Sage Origami Paper Wing */}
        <path d="M20.2 20.0V11.6L25.4 6.5V12.6L20.2 20.0Z" fill={wingMid} />
        <path d="M25.4 6.5H35.0L25.4 12.6V6.5Z" fill={wingShadow} />
        <path d="M20.2 20.0L25.4 12.6L35.0 6.5L30.6 12.9L20.2 20.0Z" fill={`url(#${gradWingId})`} />
      </g>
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
        surface="bare"
        tone={onDarkBg ? "light" : "dark"}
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
