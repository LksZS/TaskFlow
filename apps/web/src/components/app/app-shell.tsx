"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { AppSidebar } from "./app-sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { TaskDrawer } from "./task-drawer";
import { NewTaskDialog } from "./new-task-dialog";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [newTaskOpen, setNewTaskOpen] = React.useState(false);
  const [mobileNav, setMobileNav] = React.useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toggleTheme } = useStore();

  // fecha drawer de tarefa quando a rota muda sem parâmetro
  const taskParam = searchParams.get("task");
  const closeDrawer = React.useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("task");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  // Permite que qualquer página abra o compositor de tarefas sem prop drilling.
  React.useEffect(() => {
    const openComposer = () => setNewTaskOpen(true);
    const openPalette = () => setSearchOpen(true);
    window.addEventListener("taskflow:new-task", openComposer);
    window.addEventListener("taskflow:search", openPalette);
    return () => {
      window.removeEventListener("taskflow:new-task", openComposer);
      window.removeEventListener("taskflow:search", openPalette);
    };
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        toggleTheme();
      }
      if (!mod && !e.shiftKey && e.key.toLowerCase() === "c" && !isTyping()) {
        e.preventDefault();
        setNewTaskOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleTheme]);

  React.useEffect(() => {
    setMobileNav(false);
  }, [pathname]);

  return (
    <div className="flex min-h-svh bg-background">
      <div className="hidden lg:block">
        <AppSidebar onOpenSearch={() => setSearchOpen(true)} />
      </div>
      <AnimatePresence>
        {mobileNav && (
          <React.Fragment>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNav(false)}
              className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden"
            >
              <AppSidebar scope="mobile" onOpenSearch={() => { setMobileNav(false); setSearchOpen(true); }} />
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute right-2 top-2.5"
                onClick={() => setMobileNav(false)}
                aria-label="Fechar menu"
              >
                <X className="h-4 w-4" />
              </Button>
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSearch={() => setSearchOpen(true)} onOpenMobileNav={() => setMobileNav(true)} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} onNewTask={() => setNewTaskOpen(true)} />
      <TaskDrawer taskId={taskParam} onClose={closeDrawer} />
      <NewTaskDialog open={newTaskOpen} onOpenChange={setNewTaskOpen} />
    </div>
  );
}

function isTyping() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || (el as HTMLElement).isContentEditable;
}
