"use client";

import * as React from "react";
import { toast } from "sonner";
import type { Task, TaskStatus } from "@/lib/data/types";
import * as db from "@/lib/data";

type NewTaskInput = {
  title: string;
  description: string;
  projectId: string;
  listId: string;
  status: TaskStatus;
  priority: Task["priority"];
  assigneeIds: string[];
  dueDate: string | null;
  labelIds?: string[];
};

interface StoreValue {
  tasks: Task[];
  members: typeof db.members;
  theme: "light" | "dark";
  accent: string;
  sidebarCollapsed: boolean;
  reduceMotion: boolean;
  notifications: typeof db.notifications;
  consents: typeof db.consents;
  privacyRequests: typeof db.privacyRequests;
  retention: typeof db.retentionPolicies;
  incidents: typeof db.incidents;
  automationRules: typeof db.automationRules;
  toggleTheme: () => void;
  setTheme: (t: "light" | "dark") => void;
  setAccent: (a: string) => void;
  toggleSidebar: () => void;
  setReduceMotion: (v: boolean) => void;
  moveTask: (taskId: string, status: TaskStatus, overId?: string) => void;
  updateTask: (taskId: string, patch: Partial<Task>) => void;
  createTask: (input: NewTaskInput) => string;
  deleteTask: (taskId: string) => void;
  addComment: (taskId: string, body: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  addChecklist: (taskId: string, title: string) => void;
  toggleAssignee: (taskId: string, memberId: string) => void;
  toggleLabel: (taskId: string, labelId: string) => void;
  toggleWatch: (taskId: string, memberId: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  toggleConsent: (id: string) => void;
  createPrivacyRequest: (input: { right: string; details: string; scope: "ACCOUNT" | "WORKSPACE" }) => string;
  advancePrivacyRequest: (id: string) => void;
  toggleRetention: (id: string) => void;
  addIncidentNote: (incidentId: string, note: string, type: string) => void;
  toggleAutomation: (id: string) => void;
  updateMemberRole: (id: string, role: string) => void;
  resetDemo: () => void;
  unreadCount: number;
}

const StoreContext = React.createContext<StoreValue | null>(null);

const STORAGE_KEY = "taskflow.demo.v2";
/**
 * Versão do dataset de demonstração. Ao evoluir os dados fictícios, incrementar
 * invalida snapshots antigos do localStorage — caso contrário um visitante
 * recorrente veria a fila de trabalho desatualizada da persona.
 */
const DATASET_VERSION = 2;

type Persisted = {
  datasetVersion?: number;
  tasks?: Task[];
  theme?: "light" | "dark";
  accent?: string;
  sidebarCollapsed?: boolean;
  reduceMotion?: boolean;
  notifications?: typeof db.notifications;
  consents?: typeof db.consents;
  privacyRequests?: typeof db.privacyRequests;
  retention?: typeof db.retentionPolicies;
  incidents?: typeof db.incidents;
  automationRules?: typeof db.automationRules;
  memberRoles?: Record<string, string>;
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = React.useState<Task[]>(db.tasks);
  const [notifications, setNotifications] = React.useState(db.notifications);
  const [consents, setConsents] = React.useState(db.consents);
  const [privacyRequests, setPrivacyRequests] = React.useState(db.privacyRequests);
  const [retention, setRetention] = React.useState(db.retentionPolicies);
  const [incidents, setIncidents] = React.useState(db.incidents);
  const [automationRules, setAutomationRules] = React.useState(db.automationRules);
  const [memberRoles, setMemberRoles] = React.useState<Record<string, string>>({});
  const [theme, setThemeState] = React.useState<"light" | "dark">("light");
  const [accent, setAccentState] = React.useState("#3b66f6");
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [reduceMotion, setReduceMotionState] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  // hydrate
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p: Persisted = JSON.parse(raw);
        // Preferências (tema/acento) sobrevivem; dados só se o dataset bater.
        const sameDataset = p.datasetVersion === DATASET_VERSION;
        if (sameDataset && p.tasks) setTasks(p.tasks);
        if (sameDataset && p.notifications) setNotifications(p.notifications);
        if (sameDataset && p.consents) setConsents(p.consents);
        if (sameDataset && p.privacyRequests) setPrivacyRequests(p.privacyRequests);
        if (sameDataset && p.retention) setRetention(p.retention);
        if (sameDataset && p.incidents) setIncidents(p.incidents);
        if (sameDataset && p.automationRules) setAutomationRules(p.automationRules);
        if (sameDataset && p.memberRoles) setMemberRoles(p.memberRoles);
        if (p.accent) setAccentState(p.accent);
        if (typeof p.sidebarCollapsed === "boolean") setSidebarCollapsed(p.sidebarCollapsed);
        if (typeof p.reduceMotion === "boolean") setReduceMotionState(p.reduceMotion);
        if (p.theme) {
          setThemeState(p.theme);
          document.documentElement.classList.toggle("dark", p.theme === "dark");
        }
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setThemeState("dark");
        document.documentElement.classList.add("dark");
      }
    } catch {
      /* storage indisponível */
    }
    setHydrated(true);
  }, []);

  // persist
  React.useEffect(() => {
    if (!hydrated) return;
    const payload: Persisted = {
      datasetVersion: DATASET_VERSION,
      tasks,
      theme,
      accent,
      sidebarCollapsed,
      reduceMotion,
      notifications,
      consents,
      privacyRequests,
      retention,
      incidents,
      automationRules,
      memberRoles,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* quota */
    }
  }, [hydrated, tasks, theme, accent, sidebarCollapsed, reduceMotion, notifications, consents, privacyRequests, retention, incidents, automationRules, memberRoles]);

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const members = React.useMemo(
    () => db.members.map((m) => (memberRoles[m.id] ? { ...m, role: memberRoles[m.id] as typeof m.role } : m)),
    [memberRoles],
  );

  const toggleTheme = React.useCallback(() => {
    setThemeState((t) => {
      const next = t === "light" ? "dark" : "light";
      toast.success(next === "dark" ? "Tema escuro ativado" : "Tema claro ativado", { duration: 1800 });
      return next;
    });
  }, []);

  const setTheme = React.useCallback((t: "light" | "dark") => setThemeState(t), []);

  const setAccent = React.useCallback((a: string) => {
    setAccentState(a);
    toast.success("Cor de destaque atualizada");
  }, []);

  const toggleSidebar = React.useCallback(() => setSidebarCollapsed((v) => !v), []);
  const setReduceMotion = React.useCallback((v: boolean) => {
    setReduceMotionState(v);
    document.documentElement.style.scrollBehavior = v ? "auto" : "smooth";
  }, []);

  const logActivity = React.useCallback(() => {}, []);

  const moveTask = React.useCallback((taskId: string, status: TaskStatus, overId?: string) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === taskId);
      if (!target || target.status === status) return prev;
      const label = db.STATUS_LABEL[status] ?? status;
      toast.success(`${target.key} movida para “${label}”`, {
        description: "Evento task.updated gravado no outbox → RabbitMQ",
        duration: 2600,
      });
      return prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              completedAt: status === "done" ? new Date().toISOString() : null,
            }
          : t,
      );
    });
    void overId;
  }, []);

  const updateTask = React.useCallback((taskId: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t)));
  }, []);

  const createTask = React.useCallback((input: NewTaskInput) => {
    const id = `tsk_${Math.random().toString(36).slice(2, 10)}`;
    const project = db.projectById(input.projectId);
    const prefix = project?.name.slice(0, 3).toUpperCase() ?? "TSK";
    const count = db.tasksInProject(input.projectId).length + Math.floor(Math.random() * 40) + 160;
    const newTask: Task = {
      id,
      key: `${prefix}-${count}`,
      title: input.title,
      description: input.description,
      projectId: input.projectId,
      listId: input.listId,
      status: input.status,
      priority: input.priority,
      position: Date.now(),
      assigneeIds: input.assigneeIds,
      labelIds: input.labelIds ?? [],
      dueDate: input.dueDate,
      startDate: new Date().toISOString(),
      estimateHours: null,
      loggedHours: 0,
      subtasks: [],
      comments: [],
      watcherIds: [db.currentUser.id],
      dependsOn: [],
      recurrence: "NONE",
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    setTasks((prev) => [newTask, ...prev]);
    toast.success("Tarefa criada", {
      description: `${newTask.key} · evento task.created publicado no outbox`,
    });
    return id;
  }, []);

  const deleteTask = React.useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    toast.success("Tarefa removida", { description: "Soft delete · recuperável por 30 dias" });
  }, []);

  const addComment = React.useCallback((taskId: string, body: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                { id: `cm_${Date.now()}`, authorId: db.currentUser.id, body, createdAt: new Date().toISOString() },
              ],
            }
          : t,
      ),
    );
    toast.success("Comentário publicado", { description: "Menções notificadas em tempo real via Socket.IO" });
  }, []);

  const addChecklist = React.useCallback((taskId: string, title: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: [...t.subtasks, { id: `st_${Date.now()}`, title, done: false }] }
          : t,
      ),
    );
  }, []);
  const addSubtask = addChecklist;

  const toggleSubtask = React.useCallback((taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)) }
          : t,
      ),
    );
  }, []);

  const toggleAssignee = React.useCallback((taskId: string, memberId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assigneeIds: t.assigneeIds.includes(memberId)
                ? t.assigneeIds.filter((a) => a !== memberId)
                : [...t.assigneeIds, memberId],
            }
          : t,
      ),
    );
  }, []);

  const toggleLabel = React.useCallback((taskId: string, labelId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              labelIds: t.labelIds.includes(labelId)
                ? t.labelIds.filter((l) => l !== labelId)
                : [...t.labelIds, labelId],
            }
          : t,
      ),
    );
  }, []);

  const toggleWatch = React.useCallback((taskId: string, memberId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              watcherIds: t.watcherIds.includes(memberId)
                ? t.watcherIds.filter((w) => w !== memberId)
                : [...t.watcherIds, memberId],
            }
          : t,
      ),
    );
  }, []);

  const markAllNotificationsRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("Caixa de entrada zerada");
  }, []);

  const markNotificationRead = React.useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const toggleConsent = React.useCallback((id: string) => {
    setConsents((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.required) {
          toast.error("Consentimento necessário", {
            description: "Este tratamento é essencial para a execução do contrato (art. 7º, V).",
          });
          return c;
        }
        const next = !c.granted;
        toast.success(next ? "Consentimento concedido" : "Consentimento revogado", {
          description: `${c.purpose} · registro versionado ${c.version} gravado no ConsentRecord`,
        });
        return { ...c, granted: next, updatedAt: new Date().toISOString() };
      }),
    );
  }, []);

  const createPrivacyRequest = React.useCallback(
    (input: { right: string; details: string; scope: "ACCOUNT" | "WORKSPACE" }) => {
      const num = 43 + Math.floor(Math.random() * 50);
      const protocol = `DSAR-2026-00${num}`;
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 15);
      setPrivacyRequests((prev) => [
        {
          id: `dsar_${Date.now()}`,
          protocol,
          memberId: db.currentUser.id,
          right: input.right as (typeof db.privacyRequests)[number]["right"],
          status: "RECEIVED",
          details: input.details,
          scope: input.scope,
          requestedAt: new Date().toISOString(),
          slaDeadline: deadline.toISOString(),
          completedAt: null,
        },
        ...prev,
      ]);
      toast.success("Solicitação registrada", {
        description: `${protocol} · prazo legal de 15 dias · e-mails de confirmação enviados`,
      });
      return protocol;
    },
    [],
  );

  const advancePrivacyRequest = React.useCallback((id: string) => {
    const order = ["RECEIVED", "IDENTITY_CHECK", "IN_PROGRESS", "COMPLETED"] as const;
    setPrivacyRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = order.indexOf(r.status as (typeof order)[number]);
        const next = order[Math.min(idx + 1, order.length - 1)];
        toast.success(`Solicitação atualizada → ${next}`, {
          description: next === "COMPLETED" ? "Evidências anexadas ao registro de auditoria" : undefined,
        });
        return {
          ...r,
          status: next,
          completedAt: next === "COMPLETED" ? new Date().toISOString() : r.completedAt,
        };
      }),
    );
  }, []);

  const toggleRetention = React.useCallback((id: string) => {
    setRetention((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
    toast.success("Política de retenção atualizada");
  }, []);

  const addIncidentNote = React.useCallback((incidentId: string, note: string, type: string) => {
    setIncidents((prev) =>
      prev.map((i) =>
        i.id === incidentId
          ? {
              ...i,
              timeline: [
                ...i.timeline,
                { id: `it_${Date.now()}`, type, note, at: new Date().toISOString() },
              ],
            }
          : i,
      ),
    );
    toast.success("Registro adicionado à linha do tempo");
  }, []);

  const toggleAutomation = React.useCallback((id: string) => {
    setAutomationRules((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
    toast.success("Automação atualizada");
  }, []);

  const updateMemberRole = React.useCallback((id: string, role: string) => {
    setMemberRoles((prev) => ({ ...prev, [id]: role }));
    toast.success("Permissões atualizadas", { description: "RBAC reavaliado · log de auditoria gravado" });
  }, []);

  const resetDemo = React.useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setTasks(db.tasks);
    setNotifications(db.notifications);
    setConsents(db.consents);
    setPrivacyRequests(db.privacyRequests);
    setRetention(db.retentionPolicies);
    setIncidents(db.incidents);
    setAutomationRules(db.automationRules);
    setMemberRoles({});
    toast.success("Demonstração restaurada ao estado original");
  }, []);

  const unreadCount = React.useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value: StoreValue = {
    tasks,
    members,
    theme,
    accent,
    sidebarCollapsed,
    reduceMotion,
    notifications,
    consents,
    privacyRequests,
    retention,
    incidents,
    automationRules,
    toggleTheme,
    setTheme,
    setAccent,
    toggleSidebar,
    setReduceMotion,
    moveTask,
    updateTask,
    createTask,
    deleteTask,
    addComment,
    toggleSubtask,
    addSubtask,
    addChecklist,
    toggleAssignee,
    toggleLabel,
    toggleWatch,
    markAllNotificationsRead,
    markNotificationRead,
    toggleConsent,
    createPrivacyRequest,
    advancePrivacyRequest,
    toggleRetention,
    addIncidentNote,
    toggleAutomation,
    updateMemberRole,
    resetDemo,
    unreadCount,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore deve ser usado dentro de StoreProvider");
  return ctx;
}
