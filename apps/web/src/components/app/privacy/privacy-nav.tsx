"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  Download,
  Gavel,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/app/privacy", label: "Visão geral", icon: ShieldCheck },
  { href: "/app/privacy/requests", label: "Solicitações", icon: Download },
  { href: "/app/privacy/consents", label: "Consentimentos", icon: SlidersHorizontal },
  { href: "/app/privacy/inventory", label: "Inventário (RoPA)", icon: ClipboardList },
  { href: "/app/privacy/retention", label: "Retenção", icon: Timer },
  { href: "/app/privacy/incidents", label: "Incidentes", icon: Gavel },
  { href: "/app/privacy/audit", label: "Auditoria", icon: BookOpen },
];

export function PrivacyNav() {
  const pathname = usePathname();
  return (
    <div className="border-b">
      <div className="mx-auto flex max-w-[1400px] items-center gap-0.5 overflow-x-auto px-4 no-scrollbar lg:px-7">
        {TABS.map((t) => {
          const active = t.href === "/app/privacy" ? pathname === t.href : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 px-2.5 pb-2 pt-2.5 text-[12px] font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
              {active && <span className="absolute inset-x-1.5 -bottom-px h-[2px] rounded-full bg-foreground" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function PrivacyHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{title}</h1>
        <p className="mt-0.5 max-w-2xl text-[12.5px] text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
