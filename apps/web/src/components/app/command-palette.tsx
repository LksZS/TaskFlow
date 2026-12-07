"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  ArrowRight,
  Boxes,
  CircleCheckBig,
  FolderKanban,
  Gauge,
  Home,
  Inbox,
  KanbanSquare,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  Workflow,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";

export function CommandPalette({
  open,
  onOpenChange,
  onNewTask,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onNewTask: () => void;
}) {
  const router = useRouter();
  const { tasks, theme, toggleTheme } = useStore();
  const [query, setQuery] = React.useState("");

  const go = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  React.useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const matchedTasks = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tasks.filter((t) => t.assigneeIds.includes(db.currentUser.id)).slice(0, 5);
    return tasks
      .filter((t) => t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q))
      .slice(0, 6);
  }, [tasks, query]);

  const matchedProjects = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return db.projects.slice(0, 4);
    return db.projects.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 4);
  }, [query]);

  const matchedMembers = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return db.members.filter((m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)).slice(0, 4);
  }, [query]);

  const pages = [
    { label: "Home", href: "/app", icon: Home },
    { label: "Minhas tarefas", href: "/app/my-tasks", icon: CircleCheckBig },
    { label: "Caixa de entrada", href: "/app/inbox", icon: Inbox },
    { label: "Todos os projetos", href: "/app/projects", icon: FolderKanban },
    { label: "Espaços", href: "/app/spaces", icon: Boxes },
    { label: "Pessoas", href: "/app/team", icon: Users },
    { label: "Relatórios", href: "/app/reports", icon: Gauge },
    { label: "Automações", href: "/app/automations", icon: Workflow },
    { label: "Central de privacidade", href: "/app/privacy", icon: ShieldCheck },
    { label: "Configurações", href: "/app/settings", icon: Settings },
  ].filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="max-w-xl gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Busca rápida</DialogTitle>
        <Command
          label="Busca rápida"
          className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
          shouldFilter={false}
        >
          <div className="flex items-center gap-2 border-b px-3.5">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Buscar tarefas, projetos, pessoas ou ir para…"
              className="h-12 w-full bg-transparent text-[13.5px] outline-none placeholder:text-muted-foreground/60"
            />
            <span className="kbd">ESC</span>
          </div>
          <Command.List className="max-h-[380px] overflow-y-auto p-2">
            <Command.Empty className="py-10 text-center text-[12.5px] text-muted-foreground">
              Nenhum resultado para “{query}”.
            </Command.Empty>

            <Command.Group heading="Ações">
              <Item onSelect={() => { onOpenChange(false); onNewTask(); }}>
                <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-500/12 text-brand-600">
                  <Plus className="h-3.5 w-3.5" />
                </span>
                <span className="flex-1 text-[13px]">Criar nova tarefa</span>
                <span className="kbd">C</span>
              </Item>
              <Item onSelect={() => toggleTheme()}>
                <span className="grid h-6 w-6 place-items-center rounded-md bg-muted text-muted-foreground">
                  {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                </span>
                <span className="flex-1 text-[13px]">{theme === "light" ? "Ativar tema escuro" : "Ativar tema claro"}</span>
                <span className="kbd">⌘⇧L</span>
              </Item>
            </Command.Group>

            {matchedTasks.length > 0 && (
              <Command.Group heading="Tarefas">
                {matchedTasks.map((t) => (
                  <Item key={t.id} onSelect={() => go(`/app/projects/${t.projectId}?task=${t.id}`)}>
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-muted font-mono text-[8px] font-bold text-muted-foreground">
                      {t.key.split("-")[0]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px]">{t.title}</span>
                      <span className="block text-[10.5px] text-muted-foreground">
                        {t.key} · {db.STATUS_LABEL[t.status]}
                      </span>
                    </span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                  </Item>
                ))}
              </Command.Group>
            )}

            {matchedProjects.length > 0 && (
              <Command.Group heading="Projetos">
                {matchedProjects.map((p) => (
                  <Item key={p.id} onSelect={() => go(`/app/projects/${p.id}`)}>
                    <span className="grid h-6 w-6 place-items-center rounded-md" style={{ background: `${p.color}18`, color: p.color }}>
                      <KanbanSquare className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1 truncate text-[13px]">{p.name}</span>
                    <span className="text-[10px] text-muted-foreground">{db.spaceById(p.spaceId)?.name}</span>
                  </Item>
                ))}
              </Command.Group>
            )}

            {matchedMembers.length > 0 && (
              <Command.Group heading="Pessoas">
                {matchedMembers.map((m) => (
                  <Item key={m.id} onSelect={() => go("/app/team")}>
                    <Avatar name={m.name} size={24} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px]">{m.name}</span>
                      <span className="block text-[10.5px] text-muted-foreground">{m.email}</span>
                    </span>
                    <Badge variant="muted" className="text-[9px]">{m.role.toLowerCase()}</Badge>
                  </Item>
                ))}
              </Command.Group>
            )}

            {pages.length > 0 && (
              <Command.Group heading="Ir para">
                {pages.map((p) => (
                  <Item key={p.href} onSelect={() => go(p.href)}>
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-muted text-muted-foreground">
                      <p.icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1 text-[13px]">{p.label}</span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                  </Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
          <div className="flex items-center gap-3 border-t px-3.5 py-2 text-[10.5px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="kbd">↑</span><span className="kbd">↓</span> navegar</span>
            <span className="flex items-center gap-1"><span className="kbd">↵</span> abrir</span>
            <span className="ml-auto flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> índice atualizado
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function Item({ children, onSelect }: { children: React.ReactNode; onSelect: () => void }) {
  return (
    <Command.Item
      onSelect={onSelect}
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-foreground outline-none transition-colors",
        "data-[selected=true]:bg-accent",
      )}
    >
      {children}
    </Command.Item>
  );
}
