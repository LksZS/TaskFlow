"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Filter,
  GanttChartSquare,
  KanbanSquare,
  LayoutDashboard,
  ListChecks,
  Lock,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Tip } from "@/components/ui/tooltip";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";
import { PRIORITY_META } from "@taskflow/shared";
import { KanbanBoard } from "./kanban";
import { ListView } from "./list-view";
import { CalendarView, ProjectDashboard, TimelineView } from "./project-extra-views";

type View = "board" | "list" | "calendar" | "timeline" | "dashboard";

const VIEWS: { id: View; label: string; icon: React.ElementType }[] = [
  { id: "board", label: "Board", icon: KanbanSquare },
  { id: "list", label: "Lista", icon: ListChecks },
  { id: "calendar", label: "Calendário", icon: CalendarDays },
  { id: "timeline", label: "Timeline", icon: GanttChartSquare },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export function ProjectView({ projectId }: { projectId: string }) {
  const project = db.projectById(projectId);
  const space = db.spaceById(project?.spaceId ?? "");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { tasks } = useStore();

  const [view, setView] = React.useState<View>("board");
  const [query, setQuery] = React.useState("");
  const [activeList, setActiveList] = React.useState<string>("all");
  const [groupBy, setGroupBy] = React.useState<"status" | "priority" | "assignee">("status");
  const [filters, setFilters] = React.useState<{ priorities: string[]; assignees: string[]; labels: string[]; overdue: boolean }>({
    priorities: [],
    assignees: [],
    labels: [],
    overdue: false,
  });

  if (!project) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <p className="text-[15px] font-semibold">Projeto não encontrado</p>
        <p className="text-[13px] text-muted-foreground">Ele pode ter sido arquivado ou você não tem acesso.</p>
        <Link href="/app/projects"><Button variant="outline" size="sm">Ver todos os projetos</Button></Link>
      </div>
    );
  }

  const lists = db.taskLists.filter((l) => l.projectId === project.id);
  const projectTasks = tasks.filter((t) => t.projectId === project.id);

  const filtered = projectTasks.filter((t) => {
    if (activeList !== "all" && t.listId !== activeList) return false;
    if (query && !`${t.title} ${t.key}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (filters.priorities.length && !filters.priorities.includes(t.priority)) return false;
    if (filters.assignees.length && !t.assigneeIds.some((a) => filters.assignees.includes(a))) return false;
    if (filters.labels.length && !t.labelIds.some((l) => filters.labels.includes(l))) return false;
    if (filters.overdue && !(t.dueDate && daysUntil(t.dueDate) < 0 && t.status !== "done")) return false;
    return true;
  });

  const stats = db.projectStats(project.id);
  const activeFilterCount = filters.priorities.length + filters.assignees.length + filters.labels.length + (filters.overdue ? 1 : 0);

  return (
    <div className="flex h-[calc(100svh-3.5rem)] flex-col">
      {/* header */}
      <div className="border-b bg-background/80 px-4 pb-0 pt-3 backdrop-blur lg:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${project.color}18`, color: project.color }}>
            <span className="text-[15px] font-bold">{project.name[0]}</span>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Link href="/app/projects" className="hover:text-foreground">Projetos</Link>
              <ChevronRight className="h-2.5 w-2.5" />
              <Link href={`/app/spaces/${space?.id}`} className="hover:text-foreground">{space?.name}</Link>
              <ChevronRight className="h-2.5 w-2.5" />
              <span className="flex items-center gap-1">
                {project.isPrivate && <Lock className="h-2.5 w-2.5" />}
                {project.name.split(" — ")[0]}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <h1 className="text-[19px] font-semibold tracking-[-0.02em]">{project.name}</h1>
              <Badge variant={project.health === "ON_TRACK" ? "success" : project.health === "AT_RISK" ? "warning" : "danger"} className="gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {project.health === "ON_TRACK" ? "no prazo" : project.health === "AT_RISK" ? "em risco" : "atrasado"}
              </Badge>
              <Badge variant="muted">{project.status === "ACTIVE" ? "ativo" : project.status.toLowerCase()}</Badge>
            </div>
            <p className="mt-0.5 hidden max-w-2xl text-[12px] text-muted-foreground sm:block">{project.description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="mr-1 hidden items-center gap-2 sm:flex">
              <AvatarStack names={db.members.slice(0, 4).map((m) => m.name)} size={24} max={4} />
              <div className="h-5 w-px bg-border" />
            </div>
            <Tip label="Favoritar">
              <Button variant="ghost" size="icon-sm" aria-label="Favoritar"><Star className="h-3.5 w-3.5" /></Button>
            </Tip>
            <Tip label="Compartilhar">
              <Button variant="ghost" size="icon-sm" aria-label="Compartilhar"><Share2 className="h-3.5 w-3.5" /></Button>
            </Tip>
            <Button variant="brand" size="sm" className="gap-1.5" onClick={() => router.push(`/app/projects/${project.id}?task=tsk_atl_142`)}>
              <Plus className="h-3.5 w-3.5" /> Nova tarefa
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Ajustes"><MoreHorizontal className="h-4 w-4" /></Button>
          </div>
        </div>

        {/* meta strip */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: space?.color }} />
            {space?.name}
          </span>
          <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{formatDate(project.startDate)} → {formatDate(project.dueDate)}</span>
          <span className="flex items-center gap-1.5">
            <Progress value={stats.progress} className="h-1 w-16" indicatorClassName="bg-brand-500" />
            <span className="tabular-nums">{stats.progress}%</span>
          </span>
          <span>{stats.total} tarefas · {stats.done} concluídas</span>
          {stats.overdue > 0 && <span className="font-medium text-rose-500">{stats.overdue} atrasadas</span>}
        </div>

        {/* list tabs */}
        <div className="mt-2.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveList("all")}
            className={cn(
              "relative whitespace-nowrap rounded-t-md px-2.5 pb-2 pt-1 text-[12.5px] font-medium transition-colors",
              activeList === "all" ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Todas as tarefas
            <span className="ml-1 rounded bg-muted px-1 font-mono text-[9px]">{projectTasks.length}</span>
            {activeList === "all" && <span className="absolute inset-x-1.5 -bottom-px h-[2px] rounded-full bg-foreground" />}
          </button>
          {lists.map((l) => (
            <button
              key={l.id}
              onClick={() => setActiveList(l.id)}
              className={cn(
                "relative whitespace-nowrap rounded-t-md px-2.5 pb-2 pt-1 text-[12.5px] font-medium transition-colors",
                activeList === l.id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l.name}
              <span className="ml-1 rounded bg-muted px-1 font-mono text-[9px]">{projectTasks.filter((t) => t.listId === l.id).length}</span>
              {activeList === l.id && <span className="absolute inset-x-1.5 -bottom-px h-[2px] rounded-full bg-foreground" />}
            </button>
          ))}
          <button className="mb-1 ml-0.5 grid h-5 w-5 place-items-center rounded text-muted-foreground hover:bg-accent">
            <Plus className="h-3 w-3" />
          </button>
          <div className="ml-auto pb-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm"><Settings2 className="h-3.5 w-3.5" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Configurações do projeto</DropdownMenuLabel>
                <DropdownMenuItem>Campos personalizados</DropdownMenuItem>
                <DropdownMenuItem>Automações</DropdownMenuItem>
                <DropdownMenuItem>Permissões</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Arquivar projeto</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-1.5 lg:px-6">
        <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
          {VIEWS.map((v) => (
            <Tip key={v.id} label={v.label}>
              <button
                onClick={() => setView(v.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium transition-all",
                  view === v.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <v.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{v.label}</span>
              </button>
            </Tip>
          ))}
        </div>

        <div className="h-4 w-px bg-border" />

        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar tarefas…"
            className="h-7 w-[150px] pl-7 text-[11.5px]"
          />
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <button
              className={cn(
                "flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11.5px] font-medium transition-colors hover:bg-accent",
                activeFilterCount > 0 && "border-brand-500/40 bg-brand-500/[.07] text-brand-700 dark:text-brand-300",
              )}
            >
              <Filter className="h-3 w-3" />
              Filtros
              {activeFilterCount > 0 && <span className="rounded bg-brand-500 px-1 text-[9px] font-semibold text-white">{activeFilterCount}</span>}
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-2" align="start">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Prioridade</p>
            <div className="mb-2 mt-1 flex flex-wrap gap-1">
              {Object.entries(PRIORITY_META).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      priorities: f.priorities.includes(k) ? f.priorities.filter((p) => p !== k) : [...f.priorities, k],
                    }))
                  }
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px]",
                    filters.priorities.includes(k) ? "border-brand-500/40 bg-brand-500/10" : "hover:bg-accent",
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: v.color }} />
                  {v.label}
                </button>
              ))}
            </div>
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Responsável</p>
            <div className="mb-2 mt-1 max-h-32 space-y-0.5 overflow-y-auto">
              {db.members.filter((m) => m.status === "ACTIVE").slice(0, 7).map((m) => (
                <label key={m.id} className="flex cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 hover:bg-accent">
                  <Checkbox
                    checked={filters.assignees.includes(m.id)}
                    onCheckedChange={() =>
                      setFilters((f) => ({
                        ...f,
                        assignees: f.assignees.includes(m.id) ? f.assignees.filter((a) => a !== m.id) : [...f.assignees, m.id],
                      }))
                    }
                    className="h-3 w-3"
                  />
                  <Avatar name={m.name} size={16} />
                  <span className="text-[11px]">{m.name}</span>
                </label>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 hover:bg-accent">
              <Checkbox checked={filters.overdue} onCheckedChange={(v) => setFilters((f) => ({ ...f, overdue: !!v }))} className="h-3 w-3" />
              <span className="text-[11px] text-rose-600">Somente atrasadas</span>
            </label>
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" className="mt-2 h-6 w-full text-[10.5px]" onClick={() => setFilters({ priorities: [], assignees: [], labels: [], overdue: false })}>
                Limpar filtros
              </Button>
            )}
          </PopoverContent>
        </Popover>

        {(view === "board" || view === "list") && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11.5px] font-medium hover:bg-accent">
                <SlidersHorizontal className="h-3 w-3" />
                Agrupar
                <ChevronDown className="h-2.5 w-2.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44">
              {(["status", "priority", "assignee"] as const).map((k) => (
                <DropdownMenuCheckboxItem key={k} checked={groupBy === k} onCheckedChange={() => setGroupBy(k)}>
                  {k === "status" ? "Status" : k === "priority" ? "Prioridade" : "Responsável"}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <div className="ml-auto flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
          <Sparkles className="h-3 w-3 text-brand-500" />
          {filtered.length} de {projectTasks.length}
          {query && (
            <button onClick={() => setQuery("")} className="ml-1 flex items-center gap-0.5 rounded bg-muted px-1 py-0.5 hover:bg-accent">
              <X className="h-2.5 w-2.5" /> limpar
            </button>
          )}
        </div>
      </div>

      {/* body */}
      <div className={cn("min-h-0 flex-1 overflow-y-auto px-4 py-3 lg:px-6", view === "board" && "overflow-y-visible")}>
        {view === "board" && <KanbanBoard tasks={filtered} />}
        {view === "list" && <ListView tasks={filtered} groupBy={groupBy} onGroupByChange={setGroupBy} />}
        {view === "calendar" && <CalendarView tasks={filtered} />}
        {view === "timeline" && <TimelineView tasks={filtered} />}
        {view === "dashboard" && <ProjectDashboard tasks={filtered} projectId={project.id} />}
      </div>
    </div>
  );
}
