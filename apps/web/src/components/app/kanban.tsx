"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  CircleAlert,
  Clock,
  Flag,
  GripVertical,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Repeat,
} from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tip } from "@/components/ui/tooltip";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";
import type { Task, TaskStatus } from "@/lib/data/types";
import { PRIORITY_META, STATUS_META } from "@taskflow/shared";

const COLUMNS: TaskStatus[] = ["backlog", "todo", "in_progress", "review", "done"];

function TaskCardInner({ task, dragging }: { task: Task; dragging?: boolean }) {
  const labels = task.labelIds.map(db.labelById).filter(Boolean);
  const assignees = task.assigneeIds.map(db.memberById).filter(Boolean);
  const overdue = task.dueDate && daysUntil(task.dueDate) < 0 && task.status !== "done";
  const dueToday = task.dueDate && daysUntil(task.dueDate) === 0 && task.status !== "done";
  const doneSubtasks = task.subtasks.filter((s) => s.done).length;

  return (
    <div
      className={cn(
        "group/card relative rounded-lg border bg-card p-2.5 shadow-[0_1px_2px_rgba(15,23,42,.05)] transition-all",
        dragging ? "rotate-[1.5deg] shadow-float ring-2 ring-brand-500/30" : "hover:-translate-y-px hover:border-foreground/20 hover:shadow-card",
      )}
    >
      <div className="flex items-start justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <span className="font-mono text-[9.5px] font-medium text-muted-foreground">{task.key}</span>
          {task.recurrence !== "NONE" && <Repeat className="h-2.5 w-2.5 text-violet-500" />}
          {task.dependsOn.length > 0 && <CircleAlert className="h-2.5 w-2.5 text-amber-500" />}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-accent group-hover/card:opacity-100"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onSelect={() => navigator.clipboard?.writeText(task.key)}>Copiar chave</DropdownMenuItem>
            <DropdownMenuItem>Duplicar</DropdownMenuItem>
            <DropdownMenuItem>Assistir</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className={cn("mt-1 line-clamp-2 text-[12.5px] font-medium leading-snug", task.status === "done" && "text-muted-foreground line-through decoration-muted-foreground/40")}>
        {task.title}
      </p>

      {labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {labels.slice(0, 3).map((l) => (
            <span key={l!.id} className="rounded px-1.5 py-[1px] text-[9px] font-medium" style={{ background: `${l!.color}16`, color: l!.color }}>
              {l!.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2.5 flex items-center gap-2 text-[10px] text-muted-foreground">
        <Flag className="h-2.5 w-2.5" style={{ color: PRIORITY_META[task.priority].color }} />
        {task.dueDate && (
          <span
            className={cn(
              "flex items-center gap-0.5 rounded px-[3px] py-[1px]",
              overdue && "bg-rose-500/10 font-medium text-rose-600",
              dueToday && "bg-amber-500/10 font-medium text-amber-600",
            )}
          >
            <CalendarDays className="h-2.5 w-2.5" />
            {overdue ? formatDate(task.dueDate) : dueToday ? "hoje" : formatDate(task.dueDate)}
          </span>
        )}
        {task.subtasks.length > 0 && (
          <span className={cn("flex items-center gap-0.5", doneSubtasks === task.subtasks.length && "text-emerald-600")}>
            <Check className="h-2.5 w-2.5" />
            {doneSubtasks}/{task.subtasks.length}
          </span>
        )}
        {task.comments.length > 0 && (
          <span className="flex items-center gap-0.5">
            <MessageSquare className="h-2.5 w-2.5" />
            {task.comments.length}
          </span>
        )}
        <span className="ml-auto">
          <AvatarStack names={assignees.map((a) => a!.name)} size={19} max={3} />
        </span>
      </div>
    </div>
  );
}

function SortableCard({ task }: { task: Task }) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "task", task },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("touch-none", isDragging && "opacity-40")}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (!isDragging) router.push(`/app/projects/${params.id}?task=${task.id}`, { scroll: false });
      }}
      aria-label={`Tarefa ${task.key}: ${task.title}`}
    >
      <TaskCardInner task={task} />
    </div>
  );
}

function Column({ status, tasks }: { status: TaskStatus; tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${status}`, data: { type: "column", status } });
  const meta = STATUS_META[status];

  return (
    <div className="flex w-[278px] shrink-0 flex-col">
      <div className="mb-2 flex items-center gap-1.5 px-1">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />
        <span className="text-[11.5px] font-semibold">{meta.label}</span>
        <span className="rounded bg-muted px-1 font-mono text-[9.5px] text-muted-foreground">{tasks.length}</span>
        <button className="ml-auto rounded p-0.5 text-muted-foreground opacity-60 hover:bg-accent hover:opacity-100">
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button className="rounded p-0.5 text-muted-foreground opacity-60 hover:bg-accent hover:opacity-100">
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 space-y-2 rounded-lg border border-dashed border-transparent p-1 transition-colors",
          isOver && "border-brand-500/40 bg-brand-500/[.04]",
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableCard key={task.id} task={task} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="rounded-lg border border-dashed px-3 py-8 text-center text-[11px] text-muted-foreground/70">
            Arraste tarefas para cá
          </div>
        )}
        <button className="flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-[11.5px] text-muted-foreground opacity-70 transition-colors hover:bg-accent hover:opacity-100">
          <Plus className="h-3 w-3" /> Adicionar tarefa
        </button>
      </div>
    </div>
  );
}

export function KanbanBoard({ tasks }: { tasks: Task[] }) {
  const { moveTask } = useStore();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [overColumn, setOverColumn] = React.useState<TaskStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  );

  const activeTask = tasks.find((t) => t.id === activeId);

  const resolveStatus = (id: string | undefined | null): TaskStatus | null => {
    if (!id) return null;
    if (typeof id === "string" && id.startsWith("col-")) return id.replace("col-", "") as TaskStatus;
    const t = tasks.find((x) => x.id === id);
    return t?.status ?? null;
  };

  const onDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
  };

  const onDragOver = (e: DragOverEvent) => {
    if (!e.over) {
      setOverColumn(null);
      return;
    }
    const overStatus = resolveStatus(e.over.id as string);
    const activeStatus = resolveStatus(e.active.id as string);
    // feedback visual durante o arraste — o commit real acontece no dragEnd
    setOverColumn(overStatus && overStatus !== activeStatus ? overStatus : null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const taskId = String(e.active.id);
    const status = resolveStatus(e.over?.id as string | undefined);
    setActiveId(null);
    setOverColumn(null);
    if (!status) return;
    moveTask(taskId, status);
  };

  // Dica de acessibilidade: fluxo por teclado com sensor nativo do dnd-kit
  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {COLUMNS.map((status) => (
          <Column key={status} status={status} tasks={tasks.filter((t) => t.status === status)} />
        ))}
        <div className="flex w-[240px] shrink-0 flex-col">
          <div className="mb-2 flex items-center gap-1.5 px-1">
            <Plus className="h-3 w-3 text-muted-foreground" />
            <span className="text-[11.5px] font-medium text-muted-foreground">Nova coluna</span>
          </div>
          <button className="flex h-20 items-center justify-center rounded-lg border border-dashed text-[11.5px] text-muted-foreground/70 transition-colors hover:border-solid hover:bg-accent/40">
            Personalizar fluxo
          </button>
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(.16,1,.3,1)" }}>
        {activeTask && (
          <div className="w-[278px]">
            <TaskCardInner task={activeTask} dragging />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

export { TaskCardInner as KanbanCardPreview, COLUMNS as KANBAN_COLUMNS };
