export const TASK_PRIORITIES = ["urgent", "high", "medium", "low", "none"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_STATUSES = ["backlog", "todo", "in_progress", "review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_VIEWS = ["kanban", "list", "calendar", "timeline", "dashboard"] as const;
export type TaskView = (typeof TASK_VIEWS)[number];

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string; rank: number }> = {
  urgent: { label: "Urgente", color: "#f43f5e", rank: 0 },
  high: { label: "Alta", color: "#fb923c", rank: 1 },
  medium: { label: "Média", color: "#facc15", rank: 2 },
  low: { label: "Baixa", color: "#38bdf8", rank: 3 },
  none: { label: "Sem prioridade", color: "#64748b", rank: 4 },
};

export const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  backlog: { label: "Backlog", color: "#64748b" },
  todo: { label: "A fazer", color: "#818cf8" },
  in_progress: { label: "Em andamento", color: "#38bdf8" },
  review: { label: "Revisão", color: "#c084fc" },
  done: { label: "Concluído", color: "#34d399" },
};
