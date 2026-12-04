"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useLanguage } from "@/components/ui/LanguageProvider";

interface WorkspaceStepsProps {
  currentStep: "vault" | "studio" | "tracker";
}

export function WorkspaceSteps({ currentStep }: WorkspaceStepsProps) {
  const { t } = useLanguage();
  const nav = t.nav;

  const steps = [
    { id: "vault" as const, href: "/vault", label: nav.stepVault },
    { id: "studio" as const, href: "/studio", label: nav.stepStudio },
    { id: "tracker" as const, href: "/tracker", label: nav.stepTracker },
  ];

  const currentIdx = steps.findIndex((s) => s.id === currentStep);

  return (
    <nav
      aria-label="Application pipeline steps"
      className="no-print mb-5 hidden items-center gap-2 overflow-x-auto md:flex"
    >
      {steps.map((step, idx) => {
        const isActive = step.id === currentStep;
        const isCompleted = idx < currentIdx;

        return (
          <div key={step.id} className="flex items-center gap-2">
            <Link
              href={step.href}
              aria-current={isActive ? "step" : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold no-underline transition ${
                isActive
                  ? "border-[#0d0d10] bg-[#0d0d10] text-[#fafaf7] shadow-xs"
                  : isCompleted
                  ? "border-[#bfd58f] bg-[#bfd58f]/35 text-[#22320e] hover:bg-[#bfd58f]/55"
                  : "border-[#dad6c9] bg-white/80 text-[#5c5a54] hover:border-[#0d0d10] hover:text-[#0d0d10]"
              }`}
            >
              {isCompleted && <Check className="h-3 w-3 text-[#5c7838]" />}
              <span>{step.label}</span>
            </Link>
            {idx < steps.length - 1 && (
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8a8780] rtl:rotate-180" />
            )}
          </div>
        );
      })}
    </nav>
  );
}
