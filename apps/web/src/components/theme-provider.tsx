"use client";
import * as React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { StoreProvider } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <TooltipProvider delayDuration={250}>
        {children}
        <Toaster
          position="bottom-right"
          gap={8}
          toastOptions={{
            classNames: {
              toast:
                "!rounded-xl !border !border-border !bg-card !text-card-foreground !shadow-float !text-[13px]",
              description: "!text-muted-foreground !text-xs",
              success: "[&_[data-icon]]:!text-emerald-500",
            },
          }}
        />
      </TooltipProvider>
    </StoreProvider>
  );
}
