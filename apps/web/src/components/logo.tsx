import { cn } from "@/lib/utils";

export function Logo({ className, showWordmark = true, size = 28 }: { className?: string; showWordmark?: boolean; size?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className="relative grid place-items-center rounded-[9px] bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_16px_-6px_rgba(59,102,246,.8)]"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none" aria-hidden>
          <path d="M4 7.5h9.5a3 3 0 0 0 0-6H9" stroke="white" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
          <path d="M4 16.5h13.5" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="18.5" cy="7" r="2.6" fill="white" />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-tight">
          TaskFlow<span className="ml-1 align-super text-[9px] font-semibold uppercase tracking-widest text-brand-500">Adv</span>
        </span>
      )}
    </span>
  );
}
