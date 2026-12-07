"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowDown, ArrowUp, CalendarDays, Check, ChevronRight, CircleAlert, ListChecks, MessageSquare, Repeat } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import * as db from "@/lib/data";
import type { Task } from "@/lib/data/types";
import { PRIORITY_META, STATUS_META } from "@taskflow/shared";

type GroupKey = "status" | "priority" | "assignee";
type SortKey = "position" | "dueDate" | "priority" | "title";

const PRIORITY_COLOR: Record<string, string> = {
  urgent: "#f43f5e",
  high: "#fb923c",
  medium: "#facc15",
  low: "#38bdf8",
  none: "#94a3b8",
};

export function ListView({
  tasks,
  groupBy,
  onGroupByChange,
}: {
  tasks: Task[];
  groupBy: GroupKey;
  onGroupByChange: (g: GroupKey) => void;
}) {
  const params = useParams<{ id: string }>();
  const [sort, setSort] = React.useState<SortKey>("position");
  const [asc, setAsc] = React.useState(true);
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({});

  const sorted = React.useMemo(() => {
    const list = [...tasks];
    list.sort((a, b) => {
      let r = 0;
      if (sort === "dueDate") r = (a.dueDate ? new Date(a.dueDate).getTime() : Infinity) - (b.dueDate ? new Date(b.dueDate).getTime() : Infinity);
      else if (sort === "priority") r = PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank;
      else if (sort === "title") r = a.title.localeCompare(b.title);
      else r = a.position - b.position;
      return asc ? r : -r;
    });
    return list;
  }, [tasks, sort, asc]);

  const groups = React.useMemo(() => {
    if (groupBy === "status") {
      return Object.keys(STATUS_META).map((k) => ({
        key: k,
        label: STATUS_META[k as keyof typeof STATUS_META].label,
        color: STATUS_META[k as keyof typeof STATUS_META].color,
        items: sorted.filter((t) => t.status === k),
      }));
    }
    if (groupBy === "priority") {
      return Object.keys(PRIORITY_META).map((k) => ({
        key: k,
        label: PRIORITY_META[k as keyof typeof PRIORITY_META].label,
        color: PRIORITY_COLOR[k],
        items: sorted.filter((t) => t.priority === k),
      }));
    }
    return db.members
      .filter((m) => m.status === "ACTIVE")
      .map((m) => ({
        key: m.id,
        label: m.name,
        color: "#94a3b8",
        items: sorted.filter((t) => t.assigneeIds.includes(m.id)),
      }))
      .concat([{ key: "none", label: "Sem responsável", color: "#94a3b8", items: sorted.filter((t) => t.assigneeIds.length === 0) }]);
  }, [sorted, groupBy]);

  const toggleSort = (key: SortKey) => {
    if (sort === key) setAsc((v) => !v);
    else {
      setSort(key);
      setAsc(true);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b bg-surface-2/40 px-3 py-2">
        <span className="text-[10.5px] font-medium text-muted-foreground">Agrupar por</span>
        <div className="flex items-center gap-0.5 rounded-md bg-muted p-0.5">
          {(
            [
              ["status", "Status"],
              ["priority", "Prioridade"],
              ["assignee", "Responsável"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => onGroupByChange(k)}
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium transition-colors",
                groupBy === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-3 text-[10.5px] text-muted-foreground">
          <span>{tasks.length} tarefas</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" />{tasks.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0 && t.status !== "done").length} atrasadas</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse">
          <thead>
            <tr className="border-b text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="w-8 px-2 py-1.5" />
              <th className="px-2 py-1.5">
                <button onClick={() => toggleSort("title")} className="flex items-center gap-1 hover:text-foreground">
                  Tarefa {sort === "title" && (asc ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />)}
                </button>
              </th>
              <th className="w-[110px] px-2 py-1.5">Status</th>
              <th className="w-[90px] px-2 py-1.5">
                <button onClick={() => toggleSort("priority")} className="flex items-center gap-1 hover:text-foreground">
                  Prioridade {sort === "priority" && (asc ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />)}
                </button>
              </th>
              <th className="w-[100px] px-2 py-1.5">
                <button onClick={() => toggleSort("dueDate")} className="flex items-center gap-1 hover:text-foreground">
                  Prazo {sort === "dueDate" && (asc ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />)}
                </button>
              </th>
              <th className="w-[130px] px-2 py-1.5">Etiquetas</th>
              <th className="w-[80px] px-2 py-1.5">Resp.</th>
              <th className="w-[60px] px-2 py-1.5" />
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              if (g.items.length === 0) return null;
              const isCollapsed = collapsed[g.key];
              return (
                <React.Fragment key={g.key}>
                  <tr className="bg-surface-2/50">
                    <td colSpan={8} className="px-2 py-1">
                      <button onClick={() => setCollapsed((p) => ({ ...p, [g.key]: !p[g.key] }))} className="flex items-center gap-1.5 py-0.5 text-[11px] font-semibold">
                        <ChevronRight className={cn("h-3 w-3 text-muted-foreground transition-transform", !isCollapsed && "rotate-90")} />
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: g.color }} />
                        {g.label}
                        <span className="rounded bg-muted px-1 font-mono text-[9px] font-normal text-muted-foreground">{g.items.length}</span>
                      </button>
                    </td>
                  </tr>
                  {!isCollapsed &&
                    g.items.map((t) => {
                      const overdue = t.dueDate && daysUntil(t.dueDate) < 0 && t.status !== "done";
                      const labels = t.labelIds.map(db.labelById).filter(Boolean);
                      return (
                        <tr key={t.id} className="group border-b border-border/60 transition-colors hover:bg-accent/40 last:border-0">
                          <td className="px-2 py-1.5 align-middle">
                            <span
                              className={cn(
                                "grid h-3.5 w-3.5 place-items-center rounded border",
                                t.status === "done" && "border-emerald-500 bg-emerald-500 text-white",
                              )}
                            >
                              {t.status === "done" && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                            </span>
                          </td>
                          <td className="max-w-0 px-2 py-1.5">
                            <Link href={`/app/projects/${params.id}?task=${t.id}`} className="flex items-center gap-1.5">
                              <span className="shrink-0 font-mono text-[9.5px] text-muted-foreground">{t.key}</span>
                              <span className={cn("truncate text-[12.5px] font-medium group-hover:text-brand-600 dark:group-hover:text-brand-300", t.status === "done" && "text-muted-foreground line-through")}>
                                {t.title}
                              </span>
                              {t.recurrence !== "NONE" && <Repeat className="h-2.5 w-2.5 shrink-0 text-violet-500" />}
                              {t.dependsOn.length > 0 && <CircleAlert className="h-2.5 w-2.5 shrink-0 text-amber-500" />}
                            </Link>
                          </td>
                          <td className="px-2 py-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0 text-[10px]">
                              <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[t.status].color }} />
                              {STATUS_META[t.status].label}
                            </span>
                          </td>
                          <td className="px-2 py-1.5">
                            <span className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                              <span className="h-1.5 w-1.5 rounded-full" style={{ background: PRIORITY_COLOR[t.priority] }} />
                              {PRIORITY_META[t.priority].label}
                            </span>
                          </td>
                          <td className="px-2 py-1.5">
                            {t.dueDate ? (
                              <span className={cn("flex items-center gap-1 text-[10.5px]", overdue ? "font-medium text-rose-600" : "text-muted-foreground")}>
                                <CalendarDays className="h-2.5 w-2.5" />
                                {formatDate(t.dueDate)}
                              </span>
                            ) : (
                              <span className="text-[10.5px] text-muted-foreground/50">—</span>
                            )}
                          </td>
                          <td className="px-2 py-1.5">
                            <span className="flex flex-wrap gap-1">
                              {labels.slice(0, 2).map((l) => (
                                <span key={l!.id} className="rounded px-1 py-[1px] text-[9px] font-medium" style={{ background: `${l!.color}16`, color: l!.color }}>
                                  {l!.name}
                                </span>
                              ))}
                              {labels.length > 2 && <span className="text-[9px] text-muted-foreground">+{labels.length - 2}</span>}
                            </span>
                          </td>
                          <td className="px-2 py-1.5">
                            <AvatarStack names={t.assigneeIds.map((id) => db.memberById(id)?.name ?? "")} size={19} max={2} />
                          </td>
                          <td className="px-2 py-1.5">
                            <span className="flex items-center justify-end gap-1.5 text-[9.5px] text-muted-foreground">
                              {t.comments.length > 0 && (
                                <span className="flex items-center gap-0.5"><MessageSquare className="h-2.5 w-2.5" />{t.comments.length}</span>
                              )}
                              {t.subtasks.length > 0 && (
                                <span className="flex items-center gap-0.5"><ListChecks className="h-2.5 w-2.5" />{t.subtasks.filter((s) => s.done).length}/{t.subtasks.length}</span>
                              )}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
