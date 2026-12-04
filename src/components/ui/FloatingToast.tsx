"use client";

import { Check } from "lucide-react";

interface FloatingToastProps {
  message: string | null;
}

/** Quiet, non-intrusive bottom toast visible across scrolled desktop & mobile viewports. */
export function FloatingToast({ message }: FloatingToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 inset-x-4 z-[70] flex justify-center md:inset-x-auto md:end-6 md:bottom-6"
    >
      <div className="inline-flex max-w-md items-center gap-2 rounded-full border border-[#5c7838]/30 bg-[#0d0d10] px-4 py-2.5 text-[12.5px] font-medium text-[#fafaf7] shadow-xl">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#bfd58f] text-[#0d0d10]">
          <Check className="h-3 w-3 stroke-[2.8]" />
        </span>
        <span className="truncate">{message}</span>
      </div>
    </div>
  );
}
