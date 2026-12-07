"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Inbox,
  ListFilter,
  Plus,
  Repeat,
  Timer,
} from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";
import type { Task } from "@/lib/data/types";
import { PRIORITY_META, STATUS_META } from "@taskflow/shared";
import { uiEvents } from "@/lib/ui-events";

type Tab = "today" | "upcoming" | "overdue" | "all" | "done";

const TABS: { id: Tab; label: string }[] = [
  { id: "today", label: "Hoje" },
  { id: "upcoming", label: "Próximas" },
  { id: "overdue", label: "Atrasadas" },
  { id: "all", label: "Todas" },
  { id: "done", label: "Concluídas" },
];

export function MyTasksPage() {
  const { tasks, updateTask } = useStore();
  const [tab, setTab] = React.useState<Tab>("today");
  const [showCompleted, setShowCompleted] = React.useState(false);

  const mine = tasks.filter((t) => t.assigneeIds.includes(db.currentUser.id));

  const filtered = React.useMemo(() => {
    const active = mine.filter((t) => t.status !== "done");
    if (tab === "today") {
      return active.filter((t) => t.dueDate && daysUntil(t.dueDate) <= 0);
    }
    if (tab === "upcoming") return active.filter((t) => t.dueDate && daysUntil(t.dueDate) > 0);
    if (tab === "overdue") return active.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0);
    if (tab === "done") return mine.filter((t) => t.status === "done");
    return active;
  }, [mine, tab]);

  const groups = React.useMemo(() => {
    const overdue = filtered.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
    const today = filtered.filter((t) => t.dueDate && daysUntil(t.dueDate) === 0);
    const tomorrow = filtered.filter((t) => t.dueDate && daysUntil(t.dueDate) === 1);
    const week = filtered.filter((t) => t.dueDate && daysUntil(t.dueDate) > 1 && daysUntil(t.dueDate) <= 7);
    const later = filtered.filter((t) => t.dueDate && daysUntil(t.dueDate) > 7);
    const none = filtered.filter((t) => !t.dueDate);
    return [
      { label: "Atrasadas", items: overdue, tone: "text-rose-600" },
      { label: "Hoje", items: today, tone: "text-amber-600" },
      { label: "Amanhã", items: tomorrow, tone: "text-foreground" },
      { label: "Esta semana", items: week, tone: "text-foreground" },
      { label: "Depois", items: later, tone: "text-muted-foreground" },
      { label: "Sem prazo", items: none, tone: "text-muted-foreground" },
    ].filter((g) => g.items.length > 0);
  }, [filtered]);

  const countFor = (t: Tab) => {
    const active = mine.filter((x) => x.status !== "done");
    if (t === "today") return active.filter((x) => x.dueDate && daysUntil(x.dueDate) <= 0).length;
    if (t === "upcoming") return active.filter((x) => x.dueDate && daysUntil(x.dueDate) > 0).length;
    if (t === "overdue") return active.filter((x) => x.dueDate && daysUntil(x.dueDate) < 0).length;
    if (t === "done") return mine.filter((x) => x.status === "done").length;
    return active.length;
  };

  const complete = (t: Task) => {
    updateTask(t.id, { status: t.status === "done" ? "todo" : "done", completedAt: t.status === "done" ? null : new Date().toISOString() });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 lg:px-7">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Minhas tarefas</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {mine.filter((t) => t.status !== "done").length} ativas · {countFor("overdue")} atrasadas · atualizadas em tempo real
          </p>
        </div>
        <Button variant="brand" size="sm" className="gap-1.5" onClick={uiEvents.newTask}>
          <Plus className="h-3.5 w-3.5" /> Nova tarefa
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-b pb-2">
        <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-all",
                tab === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              <span className={cn("rounded px-1 font-mono text-[9px]", tab === t.id ? "bg-brand-500/10 text-brand-600" : "bg-background/60 text-muted-foreground")}>
                {countFor(t.id)}
              </span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground">
          <button className="flex items-center gap-1 rounded-md border px-1.5 py-0.5 hover:bg-accent">
            <ListFilter className="h-3 w-3" /> Filtros
          </button>
          <button className="flex items-center gap-1 rounded-md border px-1.5 py-0.5 hover:bg-accent">
            <Clock className="h-3 w-3" /> Mais recentes
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center gap-2 py-16 text-center">
          <Inbox className="h-8 w-8 text-muted-foreground/30" />
          <p className="text-[13px] font-medium">Nenhuma tarefa nesta visão</p>
          <p className="text-[12px] text-muted-foreground">Aproveite para revisar o backlog ou ajudar alguém do time.</p>
        </Card>
      ) : (
        <div className="mt-3 space-y-5 pb-10">
          {groups.map((g) => (
            <div key={g.label}>
              <div className="mb-1.5 flex items-center gap-2 px-1">
                <p className={cn("text-[11px] font-semibold uppercase tracking-wider", g.tone)}>{g.label}</p>
                <span className="rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">{g.items.length}</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="overflow-hidden rounded-xl border bg-card">
                {g.items.map((t) => {
                  const project = db.projectById(t.projectId);
                  const overdue = t.dueDate && daysUntil(t.dueDate) < 0 && t.status !== "done";
                  const doneSubtasks = t.subtasks.filter((s) => s.done).length;
                  return (
                    <div
                      key={t.id}
                      className="group flex items-center gap-2.5 border-b px-3 py-2 transition-colors last:border-0 hover:bg-accent/40"
                    >
                      <Checkbox
                        checked={t.status === "done"}
                        onCheckedChange={() => complete(t)}
                        className="h-[15px] w-[15px]"
                        aria-label={`Concluir ${t.key}`}
                      />
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: PRIORITY_META[t.priority].color }} />
                      <Link href={`/app/projects/${t.projectId}?task=${t.id}`} className="min-w-0 flex-1">
                        <span className={cn("block truncate text-[12.5px] font-medium group-hover:text-brand-600 dark:group-hover:text-brand-300", t.status === "done" && "text-muted-foreground line-through")}>
                          {t.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                          <span className="font-mono">{t.key}</span>
                          <span>·</span>
                          <span className="h-1.5 w-1.5 rounded-sm" style={{ background: project?.color }} />
                          <span className="truncate">{project?.name.split(" — ")[0]}</span>
                          {t.recurrence !== "NONE" && <Repeat className="h-2.5 w-2.5 text-violet-500" />}
                        </span>
                      </Link>
                      <span className="hidden items-center gap-1 rounded-full border px-1.5 py-0 text-[9.5px] text-muted-foreground sm:flex">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[t.status].color }} />
                        {STATUS_META[t.status].label}
                      </span>
                      {t.subtasks.length > 0 && (
                        <span className="hidden items-center gap-0.5 text-[9.5px] text-muted-foreground sm:flex">
                          <Check className="h-2.5 w-2.5" />
                          {doneSubtasks}/{t.subtasks.length}
                        </span>
                      )}
                      {t.dueDate ? (
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px]",
                            overdue ? "bg-rose-500/10 font-medium text-rose-600" : daysUntil(t.dueDate) === 0 ? "bg-amber-500/10 font-medium text-amber-600" : "text-muted-foreground",
                          )}
                        >
                          <CalendarDays className="h-2.5 w-2.5" />
                          {daysUntil(t.dueDate) === 0 ? "hoje" : overdue ? `${Math.abs(daysUntil(t.dueDate))}d atrás` : formatDate(t.dueDate)}
                        </span>
                      ) : (
                        <span className="shrink-0 text-[10px] text-muted-foreground/50">sem prazo</span>
                      )}
                      <AvatarStack names={t.assigneeIds.map((id) => db.memberById(id)?.name ?? "")} size={18} max={2} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
