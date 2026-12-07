"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  GitBranch,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import * as db from "@/lib/data";
import type { Task } from "@/lib/data/types";
import { PRIORITY_META, STATUS_META } from "@taskflow/shared";

/* ─────────────────────────────── Calendário ─────────────────────────────── */

export function CalendarView({ tasks }: { tasks: Task[] }) {
  const params = useParams<{ id: string }>();
  const [monthOffset, setMonthOffset] = React.useState(0);
  const base = new Date();
  base.setDate(1);
  base.setMonth(base.getMonth() + monthOffset);

  const year = base.getFullYear();
  const month = base.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = (firstWeekday + 6) % 7; // segunda como primeiro dia

  const cells = Array.from({ length: leading + daysInMonth }, (_, i) => {
    if (i < leading) return null;
    const day = i - leading + 1;
    const date = new Date(year, month, day);
    const dayTasks = tasks.filter((t) => {
      if (!t.dueDate) return false;
      const d = new Date(t.dueDate);
      return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
    });
    return { day, date, tasks: dayTasks };
  });

  const monthLabel = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(base);
  const isToday = (d: Date) => d.toDateString() === new Date().toDateString();

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button onClick={() => setMonthOffset((v) => v - 1)} className="grid h-6 w-6 place-items-center rounded hover:bg-accent">
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[130px] text-center text-[12.5px] font-semibold capitalize">{monthLabel}</span>
          <button onClick={() => setMonthOffset((v) => v + 1)} className="grid h-6 w-6 place-items-center rounded hover:bg-accent">
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          {monthOffset !== 0 && (
            <button onClick={() => setMonthOffset(0)} className="rounded px-1.5 py-0.5 text-[10.5px] text-brand-600 hover:bg-accent dark:text-brand-400">
              hoje
            </button>
          )}
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> concluída</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> atrasada</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> no prazo</span>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b bg-surface-2/40 text-center text-[9.5px] font-semibold uppercase tracking-wide text-muted-foreground">
        {["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => (
          <div key={d} className="border-r py-1.5 last:border-0">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell, i) => (
          <div
            key={i}
            className={cn(
              "min-h-[92px] border-b border-r p-1.5 last:border-r-0",
              i % 7 === 6 && "border-r-0",
              !cell && "bg-surface-2/30",
              cell && isToday(cell.date) && "bg-brand-500/[.035]",
            )}
          >
            {cell && (
              <>
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-full text-[10.5px]",
                      isToday(cell.date) ? "bg-brand-500 font-semibold text-white" : "text-muted-foreground",
                    )}
                  >
                    {cell.day}
                  </span>
                  {cell.tasks.length > 2 && <span className="text-[8.5px] text-muted-foreground">+{cell.tasks.length - 2}</span>}
                </div>
                <div className="mt-1 space-y-0.5">
                  {cell.tasks.slice(0, 2).map((t) => {
                    const overdue = daysUntil(t.dueDate!) < 0 && t.status !== "done";
                    return (
                      <Link
                        key={t.id}
                        href={`/app/projects/${params.id}?task=${t.id}`}
                        className={cn(
                          "flex items-center gap-1 truncate rounded px-1 py-0.5 text-[8.5px] font-medium transition-colors",
                          t.status === "done"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : overdue
                              ? "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                              : "bg-brand-500/10 text-brand-700 hover:bg-brand-500/15 dark:text-brand-300",
                        )}
                      >
                        <span className="font-mono">{t.key}</span>
                        <span className="truncate">{t.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────── Timeline ─────────────────────────────── */

export function TimelineView({ tasks }: { tasks: Task[] }) {
  const params = useParams<{ id: string }>();
  const dated = tasks.filter((t) => t.dueDate);
  const all = dated.length ? dated : tasks;
  const start = Math.min(...all.map((t) => new Date(t.startDate ?? t.createdAt).getTime()));
  const end = Math.max(...all.map((t) => new Date(t.dueDate ?? Date.now()).getTime()), start + 86400000 * 14);
  const span = end - start;

  const weeks = Math.ceil(span / (86400000 * 7));
  const tickCount = Math.min(Math.max(weeks, 4), 12);

  const project = db.projectById(tasks[0]?.projectId);
  const projectStart = project ? new Date(project.startDate).getTime() : start;
  const projectEnd = project ? new Date(project.dueDate).getTime() : end;

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-2 text-[11.5px]">
          <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold">Timeline do projeto</span>
          <Badge variant="muted" className="text-[9px]">{all.length} itens</Badge>
        </div>
        <span className="text-[10.5px] text-muted-foreground">
          {formatDate(new Date(start), { day: "2-digit", month: "short" })} → {formatDate(new Date(end), { day: "2-digit", month: "short", year: "numeric" })}
        </span>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="flex border-b text-[9px] font-medium text-muted-foreground">
            <div className="w-[210px] shrink-0 border-r px-3 py-1.5">Tarefa</div>
            <div className="relative flex flex-1">
              {Array.from({ length: tickCount }).map((_, i) => {
                const d = new Date(start + (span / tickCount) * i);
                return (
                  <div key={i} className="flex-1 border-r px-1.5 py-1.5 last:border-0">
                    {formatDate(d, { day: "2-digit", month: "short" })}
                  </div>
                );
              })}
            </div>
          </div>
          {/* project bar */}
          {project && (
            <div className="flex border-b bg-brand-500/[.03]">
              <div className="w-[210px] shrink-0 border-r px-3 py-2 text-[11px] font-semibold">{project.name.split(" — ")[0]}</div>
              <div className="relative flex-1 py-2">
                <div
                  className="absolute inset-y-1.5 rounded bg-brand-500/15 ring-1 ring-brand-500/25"
                  style={{
                    left: `${((projectStart - start) / span) * 100}%`,
                    width: `${Math.max(((projectEnd - projectStart) / span) * 100, 6)}%`,
                  }}
                />
              </div>
            </div>
          )}
          {all.map((t, i) => {
            const s = new Date(t.startDate ?? t.createdAt).getTime();
            const e = t.dueDate ? new Date(t.dueDate).getTime() : s + 86400000 * 3;
            const left = Math.max(0, ((s - start) / span) * 100);
            const width = Math.min(100 - left, Math.max(((e - s) / span) * 100, 5));
            const overdue = t.dueDate && daysUntil(t.dueDate) < 0 && t.status !== "done";
            const color = STATUS_META[t.status].color;
            return (
              <div key={t.id} className="flex border-b last:border-0 hover:bg-accent/30">
                <div className="w-[210px] shrink-0 border-r px-3 py-1.5">
                  <Link href={`/app/projects/${params.id}?task=${t.id}`} className="flex items-center gap-1.5">
                    <span className="shrink-0 font-mono text-[9px] text-muted-foreground">{t.key}</span>
                    <span className="truncate text-[11px] font-medium">{t.title}</span>
                  </Link>
                </div>
                <div className="relative flex-1 py-2">
                  {Array.from({ length: tickCount }).map((_, idx) => (
                    <span key={idx} className="absolute inset-y-0 border-l border-border/40" style={{ left: `${(100 / tickCount) * idx}%` }} />
                  ))}
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0.6 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ delay: i * 0.03, duration: 0.4 }}
                    className={cn("absolute top-1/2 h-4 -translate-y-1/2 origin-left overflow-hidden rounded", overdue && "ring-1 ring-rose-500/50")}
                    style={{ left: `${left}%`, width: `${width}%`, background: `${color}30`, borderLeft: `2px solid ${color}` }}
                    title={`${t.key} · ${formatDate(t.startDate ?? t.createdAt)} → ${t.dueDate ? formatDate(t.dueDate) : "aberta"}`}
                  >
                    <span className="flex h-full items-center gap-1 whitespace-nowrap px-1.5 text-[8px] font-medium" style={{ color }}>
                      {t.assigneeIds.slice(0, 1).map((id) => db.memberById(id)?.name.split(" ")[0]).join("")}
                    </span>
                  </motion.div>
                  {overdue && <TriangleAlert className="absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-rose-500" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t bg-surface-2/40 px-3 py-1.5 text-[9.5px] text-muted-foreground">
        {Object.entries(STATUS_META).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1">
            <span className="h-1.5 w-3 rounded-sm" style={{ background: `${v.color}55`, borderLeft: `2px solid ${v.color}` }} />
            {v.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────── Dashboard ─────────────────────────────── */

export function ProjectDashboard({ tasks, projectId }: { tasks: Task[]; projectId: string }) {
  const stats = db.projectStats(projectId);
  const project = db.projectById(projectId);
  const byStatus = Object.entries(STATUS_META).map(([k, v]) => ({
    key: k,
    label: v.label,
    color: v.color,
    count: tasks.filter((t) => t.status === k).length,
  }));
  const max = Math.max(...byStatus.map((b) => b.count), 1);
  const workload = db.members
    .map((m) => ({
      member: m,
      total: tasks.filter((t) => t.assigneeIds.includes(m.id)).length,
      done: tasks.filter((t) => t.assigneeIds.includes(m.id) && t.status === "done").length,
      overdue: tasks.filter((t) => t.assigneeIds.includes(m.id) && t.dueDate && daysUntil(t.dueDate) < 0 && t.status !== "done").length,
    }))
    .filter((w) => w.total > 0)
    .sort((a, b) => b.total - a.total);

  const estimate = tasks.reduce((acc, t) => acc + (t.estimateHours ?? 0), 0);
  const logged = tasks.reduce((acc, t) => acc + t.loggedHours, 0);

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <div className="rounded-xl border bg-card p-4 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[12.5px] font-semibold">Distribuição por status</h3>
          <Badge variant={project?.health === "ON_TRACK" ? "success" : project?.health === "AT_RISK" ? "warning" : "danger"}>
            {project?.health === "ON_TRACK" ? "No prazo" : project?.health === "AT_RISK" ? "Em risco" : "Atrasado"}
          </Badge>
        </div>
        <div className="mt-4 flex h-40 items-end gap-4">
          {byStatus.map((b, i) => (
            <div key={b.key} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[10px] font-medium tabular-nums">{b.count}</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(b.count / max) * 110}px` }}
                transition={{ delay: i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-14 rounded-t-md"
                style={{ background: `linear-gradient(180deg, ${b.color}, ${b.color}99)` }}
              />
              <span className="text-center text-[9px] text-muted-foreground">{b.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3">
          <Metric icon={CheckCircle2} label="Concluídas" value={`${stats.done}/${stats.total}`} tone="text-emerald-600" />
          <Metric icon={Clock} label="Em andamento" value={String(stats.inProgress)} tone="text-sky-600" />
          <Metric icon={CircleAlert} label="Atrasadas" value={String(stats.overdue)} tone="text-rose-600" />
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <h3 className="text-[12.5px] font-semibold">Esforço</h3>
        <div className="mt-4 flex items-center justify-center">
          <div className="relative grid h-32 w-32 place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#3b66f6"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - Math.min(logged / Math.max(estimate, 1), 1)) }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <div className="text-center">
              <p className="text-xl font-semibold tabular-nums">{Math.round((logged / Math.max(estimate, 1)) * 100)}%</p>
              <p className="text-[9px] text-muted-foreground">consumido</p>
            </div>
          </div>
        </div>
        <div className="mt-3 space-y-1.5 text-[11px]">
          <div className="flex justify-between"><span className="text-muted-foreground">Estimado</span><span className="font-medium tabular-nums">{estimate}h</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Registrado</span><span className="font-medium tabular-nums">{logged}h</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Restante</span><span className="font-medium tabular-nums">{Math.max(estimate - logged, 0)}h</span></div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 lg:col-span-2">
        <h3 className="text-[12.5px] font-semibold">Carga por pessoa</h3>
        <div className="mt-3 space-y-2.5">
          {workload.map((w) => (
            <div key={w.member.id} className="flex items-center gap-2.5">
              <AvatarStack names={[w.member.name]} size={22} />
              <span className="w-24 truncate text-[11.5px] font-medium">{w.member.name.split(" ")[0]}</span>
              <div className="flex-1">
                <Progress
                  value={(w.done / Math.max(w.total, 1)) * 100}
                  className="h-1.5"
                  indicatorClassName={w.overdue > 0 ? "bg-amber-500" : "bg-emerald-500"}
                />
              </div>
              <span className="w-14 shrink-0 text-right font-mono text-[10px] text-muted-foreground">
                {w.done}/{w.total}
              </span>
              {w.overdue > 0 && <span className="shrink-0 rounded bg-rose-500/10 px-1 text-[9px] font-medium text-rose-600">{w.overdue} atrasada{w.overdue > 1 ? "s" : ""}</span>}
            </div>
          ))}
          {workload.length === 0 && <p className="py-6 text-center text-[11.5px] text-muted-foreground">Sem atribuições neste projeto.</p>}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <h3 className="text-[12.5px] font-semibold">Prazo</h3>
        {project && (
          <>
            <div className="mt-3 flex items-center gap-2 text-[11.5px]">
              <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
              {formatDate(project.startDate, { day: "2-digit", month: "short", year: "numeric" })} →{" "}
              {formatDate(project.dueDate, { day: "2-digit", month: "short", year: "numeric" })}
            </div>
            <div className="mt-3 rounded-lg bg-surface-2 p-2.5">
              <p className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                <Timer className="h-3 w-3" /> Tempo restante
              </p>
              <p className={cn("mt-0.5 text-[20px] font-semibold tabular-nums", daysUntil(project.dueDate) < 7 ? "text-rose-600" : "text-foreground")}>
                {Math.max(daysUntil(project.dueDate), 0)} dias
              </p>
            </div>
            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Entregas-chave</p>
              {tasks.slice(0, 3).map((t) => (
                <div key={t.id} className="flex items-center gap-1.5 text-[10.5px]">
                  <span className="h-1 w-1 rounded-full" style={{ background: PRIORITY_META[t.priority].color }} />
                  <span className="truncate">{t.title}</span>
                  <span className="ml-auto shrink-0 font-mono text-[9px] text-muted-foreground">{t.dueDate ? formatDate(t.dueDate) : "—"}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, tone }: { icon: React.ElementType; label: string; value: string; tone: string }) {
  return (
    <div>
      <p className={cn("flex items-center gap-1 text-[10px] font-medium", tone)}>
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className="mt-0.5 text-[16px] font-semibold tabular-nums">{value}</p>
    </div>
  );
}
