"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  CalendarDays,
  CircleAlert,
  FolderKanban,
  Grid2X2,
  List,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";

const HEALTH_META = {
  ON_TRACK: { label: "no prazo", variant: "success" as const },
  AT_RISK: { label: "em risco", variant: "warning" as const },
  OFF_TRACK: { label: "atrasado", variant: "danger" as const },
};

export function ProjectsOverview() {
  const { tasks } = useStore();
  const [query, setQuery] = React.useState("");
  const [spaceFilter, setSpaceFilter] = React.useState("all");
  const [layout, setLayout] = React.useState<"grid" | "list">("grid");

  const filtered = db.projects.filter(
    (p) =>
      (spaceFilter === "all" || p.spaceId === spaceFilter) &&
      (!query || p.name.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Projetos</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {db.projects.length} projetos em {db.spaces.length} espaços · {tasks.filter((t) => t.status !== "done").length} tarefas abertas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-lg border p-0.5">
            <button
              onClick={() => setLayout("grid")}
              className={cn("grid h-6 w-6 place-items-center rounded", layout === "grid" ? "bg-accent" : "text-muted-foreground")}
              aria-label="Visualização em grade"
            >
              <Grid2X2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setLayout("list")}
              className={cn("grid h-6 w-6 place-items-center rounded", layout === "list" ? "bg-accent" : "text-muted-foreground")}
              aria-label="Visualização em lista"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
          <Button variant="brand" size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" /> Novo projeto
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar projeto…" className="h-8 w-56 pl-8 text-[12px]" />
        </div>
        <button
          onClick={() => setSpaceFilter("all")}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors",
            spaceFilter === "all" ? "border-brand-500/40 bg-brand-500/[.07] text-brand-700 dark:text-brand-300" : "hover:bg-accent",
          )}
        >
          <Boxes className="h-3.5 w-3.5" /> Todos os espaços
        </button>
        {db.spaces.map((s) => (
          <button
            key={s.id}
            onClick={() => setSpaceFilter(s.id)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors",
              spaceFilter === s.id ? "border-brand-500/40 bg-brand-500/[.07] text-brand-700 dark:text-brand-300" : "hover:bg-accent",
            )}
          >
            <span className="h-1.5 w-1.5 rounded-sm" style={{ background: s.color }} />
            {s.name}
          </button>
        ))}
      </div>

      {layout === "grid" ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => {
            const stats = db.projectStats(p.id);
            const space = db.spaceById(p.spaceId);
            const projectTasks = tasks.filter((t) => t.projectId === p.id);
            const assignees = Array.from(new Set(projectTasks.flatMap((t) => t.assigneeIds)))
              .map((id) => db.memberById(id)?.name ?? "")
              .filter(Boolean);
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Link href={`/app/projects/${p.id}`} className="group block">
                  <div className="h-full rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-card">
                    <div className="flex items-start gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${p.color}18`, color: p.color }}>
                        <span className="text-[13px] font-bold">{p.name[0]}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold leading-tight group-hover:text-brand-600 dark:group-hover:text-brand-300">
                          {p.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
                          <span className="h-1.5 w-1.5 rounded-sm" style={{ background: space?.color }} />
                          {space?.name}
                        </p>
                      </div>
                      <Badge variant={HEALTH_META[p.health].variant} className="shrink-0 text-[9px]">{HEALTH_META[p.health].label}</Badge>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">{p.description}</p>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-[10px]">
                        <span className="text-muted-foreground">{stats.done} de {stats.total} tarefas</span>
                        <span className="font-mono font-medium">{stats.progress}%</span>
                      </div>
                      <Progress value={stats.progress} className="h-1" indicatorClassName={p.health === "OFF_TRACK" ? "bg-rose-500" : p.health === "AT_RISK" ? "bg-amber-500" : "bg-emerald-500"} />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t pt-2.5">
                      <div className="flex items-center gap-2.5 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarDays className="h-2.5 w-2.5" />{formatDate(p.dueDate)}</span>
                        {stats.overdue > 0 && <span className="flex items-center gap-0.5 font-medium text-rose-500"><CircleAlert className="h-2.5 w-2.5" />{stats.overdue}</span>}
                      </div>
                      <AvatarStack names={assignees} size={20} max={3} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
          <button className="flex min-h-[218px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground transition-colors hover:border-solid hover:bg-accent/40 hover:text-foreground">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-dashed">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-[12px] font-medium">Criar projeto</span>
            <span className="text-[10.5px] text-muted-foreground/70">Defina o espaço e as pessoas</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border bg-card">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b bg-surface-2/40 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-3 py-2">Projeto</th>
                <th className="px-3 py-2">Espaço</th>
                <th className="px-3 py-2">Saúde</th>
                <th className="px-3 py-2">Progresso</th>
                <th className="px-3 py-2">Prazo</th>
                <th className="px-3 py-2">Time</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const stats = db.projectStats(p.id);
                const space = db.spaceById(p.spaceId);
                const assignees = Array.from(new Set(tasks.filter((t) => t.projectId === p.id).flatMap((t) => t.assigneeIds)))
                  .map((id) => db.memberById(id)?.name ?? "")
                  .filter(Boolean);
                return (
                  <tr key={p.id} className="group border-b last:border-0 hover:bg-accent/40">
                    <td className="px-3 py-2">
                      <Link href={`/app/projects/${p.id}`} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-sm" style={{ background: p.color }} />
                        <span className="text-[12.5px] font-medium group-hover:text-brand-600">{p.name}</span>
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-muted-foreground">{space?.name}</td>
                    <td className="px-3 py-2"><Badge variant={HEALTH_META[p.health].variant} className="text-[9px]">{HEALTH_META[p.health].label}</Badge></td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <Progress value={stats.progress} className="h-1 w-20" />
                        <span className="font-mono text-[10px] text-muted-foreground">{stats.progress}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-muted-foreground">{formatDate(p.dueDate)}</td>
                    <td className="px-3 py-2"><AvatarStack names={assignees} size={18} max={3} /></td>
                    <td className="px-3 py-2"><ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/50" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
