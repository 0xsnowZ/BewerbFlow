"use client";

import Link from "next/link";
import { FileCheck2, FolderUp, Send } from "lucide-react";
import { useLanguage } from "@/components/ui/LanguageProvider";

interface MobileWorkspaceNavProps {
  activePath: "/vault" | "/studio" | "/tracker";
}

/** Calm thumb-friendly bottom switcher visible only on < 768px screens inside workspace views. */
export function MobileWorkspaceNav({ activePath }: MobileWorkspaceNavProps) {
  const { t } = useLanguage();
  const nav = t.nav;

  const items: Array<{
    href: "/vault" | "/studio" | "/tracker";
    label: string;
    icon: typeof FolderUp;
  }> = [
    { href: "/vault", label: nav.vault, icon: FolderUp },
    { href: "/studio", label: nav.studio, icon: FileCheck2 },
    { href: "/tracker", label: nav.tracker, icon: Send },
  ];

  return (
    <nav
      aria-label="Mobile workspace navigation"
      className="no-print fixed right-0 bottom-0 left-0 z-40 border-t border-[#dad6c9] bg-[#efede8]/92 px-3 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activePath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[11px] font-semibold no-underline transition ${
                active
                  ? "bg-[#0d0d10] text-[#bfd58f]"
                  : "text-[#2a2a2d] hover:bg-[#e5e2da]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
