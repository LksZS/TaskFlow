"use client";
import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/utils";

const PALETTE = [
  "from-indigo-500 to-blue-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-fuchsia-500 to-pink-500",
  "from-sky-500 to-cyan-500",
  "from-violet-500 to-purple-500",
  "from-rose-500 to-red-500",
  "from-lime-500 to-green-500",
];

export function hashColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 9973;
  return PALETTE[h % PALETTE.length];
}

export function Avatar({
  name,
  size = 28,
  className,
  ring = false,
  status,
}: {
  name: string;
  size?: number;
  className?: string;
  ring?: boolean;
  status?: "online" | "away" | "offline";
}) {
  const gradient = hashColor(name);
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }} title={name}>
      <AvatarPrimitive.Root
        className={cn(
          "relative flex h-full w-full select-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br text-white",
          gradient,
          ring && "ring-2 ring-background",
        )}
      >
        <span className="font-semibold uppercase" style={{ fontSize: Math.max(9, size * 0.36) }}>
          {initials(name)}
        </span>
      </AvatarPrimitive.Root>
      {status && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-background",
            status === "online" && "bg-emerald-500",
            status === "away" && "bg-amber-500",
            status === "offline" && "bg-slate-400",
          )}
          style={{ width: size * 0.32, height: size * 0.32 }}
        />
      )}
    </span>
  );
}

export function AvatarStack({ names, max = 3, size = 24 }: { names: string[]; max?: number; size?: number }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className="flex -space-x-1.5">
      {shown.map((n) => (
        <Avatar key={n} name={n} size={size} ring />
      ))}
      {rest > 0 && (
        <span
          className="flex items-center justify-center rounded-full border-2 border-background bg-muted text-[10px] font-semibold text-muted-foreground ring-0"
          style={{ width: size, height: size }}
        >
          +{rest}
        </span>
      )}
    </span>
  );
}
