"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tip } from "@/components/ui/tooltip";
import { cn, daysUntil, formatDate, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";
import { PRIORITY_META } from "@taskflow/shared";

const PRIORITY_DOT: Record<string, string> = {
  urgent: "#f43f5e",
  high: "#fb923c",
  medium: "#facc15",
  low: "#38bdf8",
  none: "#94a3b8",
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export function HomeDashboard() {
  const { tasks, members, privacyRequests } = useStore();
  const mine = tasks.filter((t) => t.assigneeIds.includes(db.currentUser.id) && t.status !== "done");
  const overdue = mine.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0);
  const dueToday = mine.filter((t) => t.dueDate && daysUntil(t.dueDate) === 0);
  const completedThisWeek = tasks.filter((t) => t.completedAt && daysUntil(t.completedAt) > -7).length;
  const openPrivacy = privacyRequests.filter((r) => !["COMPLETED", "REJECTED"].includes(r.status)).length;

  const today = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7 lg:py-6">
      {/* header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11.5px] capitalize text-muted-foreground">{today}</p>
          <h1 className="mt-0.5 text-[24px] font-semibold tracking-[-0.025em]">
            {greeting()}, {db.currentUser.name.split(" ")[0]}.
          </h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Você tem <span className="font-medium text-foreground">{mine.length} tarefas ativas</span>
            {overdue.length > 0 && (
              <>
                {" · "}
                <span className="font-medium text-rose-500">{overdue.length} atrasada{overdue.length > 1 ? "s" : ""}</span>
              </>
            )}
            .
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app/my-tasks">
            <Button variant="outline" size="sm">Minhas tarefas</Button>
          </Link>
          <Link href="/app/projects/prj_atlas">
            <Button variant="brand" size="sm" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Nova tarefa <span className="kbd ml-1 !border-white/20 !bg-white/15 !text-white">C</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Minhas tarefas", value: mine.length, hint: `${dueToday.length} vencem hoje`, icon: Clock, tone: "text-brand-600 bg-brand-500/10" },
          { label: "Concluídas (7d)", value: completedThisWeek, hint: "acima da média do time", icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-500/10" },
          { label: "Atrasadas", value: overdue.length, hint: overdue.length ? "precisam de atenção" : "tudo em dia", icon: CircleAlert, tone: "text-rose-600 bg-rose-500/10" },
          { label: "DSARs abertos", value: openPrivacy, hint: "SLA legal de 15 dias", icon: ShieldCheck, tone: "text-sky-600 bg-sky-500/10" },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.35 }}
          >
            <Card className="p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
                <span className={cn("grid h-6 w-6 place-items-center rounded-md", kpi.tone)}>
                  <kpi.icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-1.5 text-[26px] font-semibold leading-none tracking-tight tabular-nums">{String(kpi.value).padStart(2, "0")}</p>
              <p className="mt-1 text-[10.5px] text-muted-foreground">{kpi.hint}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        {/* left column */}
        <div className="space-y-4">
          {/* priority queue */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <h2 className="text-[13px] font-semibold">Foco de hoje</h2>
                <Badge variant="muted" className="text-[9px]">{mine.length}</Badge>
              </div>
              <Link href="/app/my-tasks" className="flex items-center gap-1 text-[11.5px] font-medium text-brand-600 hover:underline dark:text-brand-400">
                Ver todas <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y">
              {[...mine]
                .sort((a, b) => {
                  const pa = PRIORITY_META[a.priority].rank;
                  const pb = PRIORITY_META[b.priority].rank;
                  const da = a.dueDate ? daysUntil(a.dueDate) : 999;
                  const dbb = b.dueDate ? daysUntil(b.dueDate) : 999;
                  return pa - pb || da - dbb;
                })
                .slice(0, 6)
                .map((t) => {
                  const project = db.projectById(t.projectId);
                  const overdue = t.dueDate && daysUntil(t.dueDate) < 0;
                  const todayDue = t.dueDate && daysUntil(t.dueDate) === 0;
                  return (
                    <Link
                      key={t.id}
                      href={`/app/projects/${t.projectId}?task=${t.id}`}
                      className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent/50"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: PRIORITY_DOT[t.priority] }} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium group-hover:text-brand-600 dark:group-hover:text-brand-300">{t.title}</p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                          <span className="font-mono">{t.key}</span>
                          <span>·</span>
                          <span className="h-1.5 w-1.5 rounded-sm" style={{ background: project?.color }} />
                          <span className="truncate">{project?.name.split(" — ")[0]}</span>
                        </div>
                      </div>
                      {t.subtasks.length > 0 && (
                        <span className="hidden shrink-0 items-center gap-1 text-[10px] text-muted-foreground sm:flex">
                          <CheckCircle2 className="h-3 w-3" />
                          {t.subtasks.filter((s) => s.done).length}/{t.subtasks.length}
                        </span>
                      )}
                      {t.dueDate && (
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium",
                            overdue ? "bg-rose-500/10 text-rose-600" : todayDue ? "bg-amber-500/10 text-amber-600" : "bg-muted text-muted-foreground",
                          )}
                        >
                          {overdue ? "atrasada" : todayDue ? "hoje" : formatDate(t.dueDate)}
                        </span>
                      )}
                      <AvatarStack names={t.assigneeIds.map((id) => db.memberById(id)?.name ?? "")} size={20} max={2} />
                    </Link>
                  );
                })}
              {mine.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500/60" />
                  <p className="mt-2 text-[12.5px] text-muted-foreground">Nada atribuído a você. Bom momento para revisar o roadmap.</p>
                </div>
              )}
            </div>
          </Card>

          {/* velocity chart */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-3.5 w-3.5 text-brand-500" />
                <h2 className="text-[13px] font-semibold">Velocidade do workspace</h2>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded-full bg-brand-500" /> concluídas</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded-full bg-muted-foreground/40" /> criadas</span>
              </div>
            </div>
            <div className="h-[210px] p-3 pr-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={db.weeklyVelocity} margin={{ top: 8, right: 6, bottom: 0, left: -22 }}>
                  <defs>
                    <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b66f6" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#3b66f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#94a3b8" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#94a3b8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <RTooltip
                    contentStyle={{
                      background: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 10,
                      fontSize: 11,
                      boxShadow: "0 12px 30px -12px rgba(15,23,42,.25)",
                    }}
                    labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                  />
                  <Area type="monotone" dataKey="created" name="criadas" stroke="#94a3b8" strokeWidth={1.5} fill="url(#gradCreated)" dot={false} />
                  <Area type="monotone" dataKey="completed" name="concluídas" stroke="#3b66f6" strokeWidth={2} fill="url(#gradCompleted)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* right column */}
        <div className="space-y-4">
          {/* projects health */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <h2 className="text-[13px] font-semibold">Saúde dos projetos</h2>
              <Link href="/app/projects" className="text-[11.5px] text-muted-foreground hover:text-foreground">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y">
              {db.projects.slice(0, 4).map((p) => {
                const stats = db.projectStats(p.id);
                return (
                  <Link key={p.id} href={`/app/projects/${p.id}`} className="block px-4 py-2.5 transition-colors hover:bg-accent/50">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: p.color }} />
                      <p className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{p.name.split(" — ")[0]}</p>
                      <Badge
                        variant={p.health === "ON_TRACK" ? "success" : p.health === "AT_RISK" ? "warning" : "danger"}
                        className="shrink-0 text-[9px]"
                      >
                        {p.health === "ON_TRACK" ? "no prazo" : p.health === "AT_RISK" ? "em risco" : "atrasado"}
                      </Badge>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Progress
                        value={stats.progress}
                        className="h-1"
                        indicatorClassName={p.health === "OFF_TRACK" ? "bg-rose-500" : p.health === "AT_RISK" ? "bg-amber-500" : "bg-emerald-500"}
                      />
                      <span className="shrink-0 font-mono text-[9.5px] text-muted-foreground">{stats.progress}%</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>

          {/* activity */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <h2 className="text-[13px] font-semibold">Atividade recente</h2>
              <span className="flex items-center gap-1 text-[9.5px] text-muted-foreground">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                ao vivo
              </span>
            </div>
            <div className="px-4 py-2">
              {db.activity.slice(0, 5).map((a) => {
                const actor = members.find((m) => m.id === a.actorId);
                return (
                  <div key={a.id} className="flex items-start gap-2.5 py-1.5">
                    <Avatar name={actor?.name ?? "?"} size={22} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] leading-snug">
                        <span className="font-medium">{actor?.name.split(" ")[0]}</span>{" "}
                        <span className="text-muted-foreground">{a.action}</span>{" "}
                        <span className="font-medium">{a.target.split(" — ")[0]}</span>
                      </p>
                      <p className="text-[9.5px] text-muted-foreground/70">{relativeTime(a.createdAt)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* upcoming */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                <h2 className="text-[13px] font-semibold">Próximos prazos</h2>
              </div>
            </div>
            <div className="divide-y">
              {[...tasks]
                .filter((t) => t.status !== "done" && t.dueDate && daysUntil(t.dueDate) >= 0)
                .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
                .slice(0, 3)
                .map((t) => (
                  <Link key={t.id} href={`/app/projects/${t.projectId}?task=${t.id}`} className="flex items-center gap-2.5 px-4 py-2 hover:bg-accent/50">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border bg-surface-1 text-center leading-none">
                      <span className="text-[12px] font-semibold">{formatDate(t.dueDate, { day: "2-digit" })}</span>
                      <span className="text-[7.5px] uppercase text-muted-foreground">{formatDate(t.dueDate, { month: "short" }).replace(".", "")}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium">{t.title}</p>
                      <p className="text-[10px] text-muted-foreground">{t.key} · em {daysUntil(t.dueDate!)} dia{daysUntil(t.dueDate!) === 1 ? "" : "s"}</p>
                    </div>
                  </Link>
                ))}
            </div>
          </Card>

          <div className="rounded-xl border border-brand-500/20 bg-gradient-to-br from-brand-500/[.07] to-transparent p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-500/15 text-brand-600">
                <Zap className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[12px] font-semibold">Atalhos de teclado</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                  <span className="kbd">⌘K</span> busca global · <span className="kbd">C</span> nova tarefa ·{" "}
                  <span className="kbd">⌘⇧L</span> tema
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
