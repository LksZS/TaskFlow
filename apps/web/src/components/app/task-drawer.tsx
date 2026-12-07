"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheckBig,
  Clock,
  Copy,
  Ellipsis,
  GitBranch,
  History,
  Link2,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Repeat,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
  ListChecks,
  Flag,
  Tag,
  Fingerprint,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/input";
import { Tip } from "@/components/ui/tooltip";
import { cn, formatDate, relativeTime } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/data/types";
import { PRIORITY_META } from "@taskflow/shared";

const STATUS_COLORS: Record<string, string> = {
  backlog: "#64748b",
  todo: "#818cf8",
  in_progress: "#38bdf8",
  review: "#c084fc",
  done: "#34d399",
};

export function TaskDrawer({
  taskId,
  onClose,
}: {
  taskId: string | null;
  onClose: () => void;
}) {
  const { tasks, updateTask, toggleSubtask, addSubtask, addComment, toggleAssignee, toggleLabel, toggleWatch, deleteTask, members } = useStore();
  const task = tasks.find((t) => t.id === taskId);
  const [comment, setComment] = React.useState("");
  const [newSubtask, setNewSubtask] = React.useState("");
  const [addingSubtask, setAddingSubtask] = React.useState(false);
  const [tab, setTab] = React.useState<"comments" | "activity">("comments");

  React.useEffect(() => {
    setComment("");
    setNewSubtask("");
    setAddingSubtask(false);
    setTab("comments");
  }, [taskId]);

  if (!task) return null;

  const project = db.projectById(task.projectId);
  const space = db.spaceById(project?.spaceId ?? "");
  const doneSubtasks = task.subtasks.filter((s) => s.done).length;

  const submitComment = () => {
    if (!comment.trim()) return;
    addComment(task.id, comment.trim());
    setComment("");
  };

  return (
    <Sheet open={!!taskId} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[620px]">
        <div className="flex h-full flex-col">
          {/* header */}
          <div className="flex items-center gap-2 border-b px-4 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <span className="truncate">{space?.name}</span>
              <span>/</span>
              <Link href={`/app/projects/${project?.id}`} className="truncate font-medium text-foreground hover:underline">
                {project?.name.split(" — ")[0]}
              </Link>
              <span>/</span>
              <span className="font-mono">{task.key}</span>
            </div>
            <Tip label="Copiar link">
              <Button variant="ghost" size="icon-sm" aria-label="Copiar link">
                <Link2 className="h-3.5 w-3.5" />
              </Button>
            </Tip>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Mais ações">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem>
                  <Copy /> Duplicar tarefa
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <GitBranch /> Criar dependência
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Lock /> Tornar privada
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onClick={() => { deleteTask(task.id); onClose(); }}>
                  <Trash2 /> Excluir tarefa
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Fechar">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-4">
              <div className="flex items-center gap-2">
                <StatusPill status={task.status} onChange={(s) => updateTask(task.id, { status: s, completedAt: s === "done" ? new Date().toISOString() : null })} />
                <PriorityPill priority={task.priority} onChange={(p) => updateTask(task.id, { priority: p })} />
                {task.recurrence !== "NONE" && (
                  <Badge variant="purple" className="gap-1">
                    <Repeat className="h-2.5 w-2.5" /> {task.recurrence.toLowerCase()}
                  </Badge>
                )}
              </div>

              <textarea
                value={task.title}
                onChange={(e) => updateTask(task.id, { title: e.target.value })}
                rows={2}
                className="mt-3 w-full resize-none bg-transparent text-[19px] font-semibold leading-snug tracking-tight outline-none placeholder:text-muted-foreground/50 focus:bg-accent/30 focus:rounded-md focus:px-1.5 focus:-mx-1.5"
              />

              <div className="mt-3 grid gap-x-6 gap-y-1.5 text-[12.5px] sm:grid-cols-2">
                <Row label="Responsáveis">
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="flex items-center gap-1.5 rounded px-1 py-0.5 hover:bg-accent">
                        {task.assigneeIds.length > 0 ? (
                          <>
                            <AvatarStack names={task.assigneeIds.map((id) => db.memberById(id)?.name ?? "")} size={20} />
                            <span className="text-[12px] text-muted-foreground">
                              {task.assigneeIds.map((id) => db.memberById(id)?.name.split(" ")[0]).join(", ")}
                            </span>
                          </>
                        ) : (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <UserPlus className="h-3 w-3" /> Atribuir
                          </span>
                        )}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-1.5">
                      <p className="px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Responsáveis</p>
                      <div className="max-h-56 space-y-0.5 overflow-y-auto">
                        {members
                          .filter((m) => m.status === "ACTIVE")
                          .map((m) => (
                            <button
                              key={m.id}
                              onClick={() => toggleAssignee(task.id, m.id)}
                              className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 hover:bg-accent"
                            >
                              <Avatar name={m.name} size={22} />
                              <span className="flex-1 truncate text-left text-[12.5px]">{m.name}</span>
                              {task.assigneeIds.includes(m.id) && <Check className="h-3.5 w-3.5 text-brand-500" />}
                            </button>
                          ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </Row>
                <Row label="Prazo">
                  <input
                    type="date"
                    value={task.dueDate ? task.dueDate.slice(0, 10) : ""}
                    onChange={(e) => updateTask(task.id, { dueDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
                    className={cn(
                      "rounded bg-transparent px-1 py-0.5 text-[12.5px] outline-none hover:bg-accent",
                      task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done" && "font-medium text-rose-500",
                    )}
                  />
                </Row>
                <Row label="Prioridade">
                  <span className="flex items-center gap-1.5 px-1 text-[12.5px]">
                    <Flag className="h-3 w-3" style={{ color: PRIORITY_META[task.priority].color }} />
                    {PRIORITY_META[task.priority].label}
                  </span>
                </Row>
                <Row label="Estimativa">
                  <span className="flex items-center gap-1.5 px-1 text-[12.5px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {task.estimateHours ? `${task.loggedHours}h de ${task.estimateHours}h` : "Não estimada"}
                  </span>
                </Row>
                <Row label="Etiquetas">
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="flex flex-wrap items-center gap-1 rounded px-1 py-0.5 hover:bg-accent">
                        {task.labelIds.length ? (
                          task.labelIds.map((id) => {
                            const l = db.labelById(id);
                            return l ? (
                              <span key={id} className="rounded px-1.5 py-0.5 text-[10px] font-medium" style={{ background: `${l.color}18`, color: l.color }}>
                                {l.name}
                              </span>
                            ) : null;
                          })
                        ) : (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Tag className="h-3 w-3" /> Adicionar
                          </span>
                        )}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-1.5">
                      {db.labels.map((l) => (
                        <button key={l.id} onClick={() => toggleLabel(task.id, l.id)} className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 hover:bg-accent">
                          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: l.color }} />
                          <span className="flex-1 text-left text-[12.5px]">{l.name}</span>
                          {task.labelIds.includes(l.id) && <Check className="h-3.5 w-3.5 text-brand-500" />}
                        </button>
                      ))}
                    </PopoverContent>
                  </Popover>
                </Row>
                <Row label="Observadores">
                  <button onClick={() => toggleWatch(task.id, db.currentUser.id)} className="flex items-center gap-1.5 rounded px-1 py-0.5 text-[12.5px] hover:bg-accent">
                    <Bell className={cn("h-3 w-3", task.watcherIds.includes(db.currentUser.id) ? "text-brand-500" : "text-muted-foreground")} />
                    <span className={task.watcherIds.includes(db.currentUser.id) ? "" : "text-muted-foreground"}>
                      {task.watcherIds.includes(db.currentUser.id) ? "Assistindo" : "Assistir"}
                    </span>
                    {task.watcherIds.length > 0 && <span className="text-muted-foreground">· {task.watcherIds.length}</span>}
                  </button>
                </Row>
              </div>

              {task.dependsOn.length > 0 && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[.05] px-2.5 py-1.5">
                  <GitBranch className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p className="text-[11.5px] text-amber-700 dark:text-amber-300">
                    Bloqueada por{" "}
                    {task.dependsOn.map((key, i) => (
                      <React.Fragment key={key}>
                        {i > 0 && ", "}
                        <span className="font-mono font-medium">{key}</span>
                      </React.Fragment>
                    ))}{" "}
                    · caminho crítico
                  </p>
                </div>
              )}

              <div className="mt-5">
                <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Descrição</p>
                <textarea
                  value={task.description}
                  onChange={(e) => updateTask(task.id, { description: e.target.value })}
                  rows={3}
                  placeholder="Adicione contexto, critérios de aceite e links…"
                  className="w-full resize-y rounded-lg border border-transparent bg-transparent px-1.5 py-1.5 text-[13px] leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-border focus:border-border focus:bg-card"
                />
              </div>

              {/* subtasks */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <ListChecks className="h-3 w-3" />
                    Subtarefas
                    {task.subtasks.length > 0 && (
                      <span className="font-mono text-[10px] font-normal normal-case tracking-normal text-muted-foreground/70">
                        {doneSubtasks}/{task.subtasks.length}
                      </span>
                    )}
                  </p>
                  <button onClick={() => setAddingSubtask(true)} className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground">
                    <Plus className="h-3 w-3" /> Adicionar
                  </button>
                </div>
                {task.subtasks.length > 0 && (
                  <div className="mb-2 h-1 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-emerald-500"
                      animate={{ width: `${task.subtasks.length ? (doneSubtasks / task.subtasks.length) * 100 : 0}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}
                <div className="space-y-0.5">
                  {task.subtasks.map((s) => (
                    <label key={s.id} className="group flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 hover:bg-accent/60">
                      <Checkbox checked={s.done} onCheckedChange={() => toggleSubtask(task.id, s.id)} />
                      <span className={cn("flex-1 text-[12.5px]", s.done && "text-muted-foreground line-through")}>{s.title}</span>
                    </label>
                  ))}
                  {addingSubtask && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newSubtask.trim()) {
                          addSubtask(task.id, newSubtask.trim());
                          setNewSubtask("");
                        }
                      }}
                      className="flex items-center gap-2 px-1 py-1"
                    >
                      <span className="h-3.5 w-3.5 rounded border border-dashed" />
                      <input
                        autoFocus
                        value={newSubtask}
                        onChange={(e) => setNewSubtask(e.target.value)}
                        onBlur={() => !newSubtask && setAddingSubtask(false)}
                        placeholder="Nova subtarefa…"
                        className="flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground/60"
                      />
                    </form>
                  )}
                  {task.subtasks.length === 0 && !addingSubtask && (
                    <button onClick={() => setAddingSubtask(true)} className="w-full rounded-md border border-dashed px-2 py-1.5 text-[11.5px] text-muted-foreground hover:border-solid hover:bg-accent/50">
                      Quebrar em subtarefas
                    </button>
                  )}
                </div>
              </div>

              <Separator className="my-5" />

              {/* tabs */}
              <div className="mb-3 flex items-center gap-1">
                {(
                  [
                    ["comments", "Comentários", MessageSquare, task.comments.length],
                    ["activity", "Atividade", History, 4],
                  ] as const
                ).map(([id, label, Icon, count]) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium transition-colors",
                      tab === id ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                    <span className="text-[10px] text-muted-foreground">{count}</span>
                  </button>
                ))}
              </div>

              {tab === "comments" ? (
                <div className="space-y-3">
                  {task.comments.length === 0 && (
                    <p className="rounded-lg border border-dashed px-3 py-4 text-center text-[12px] text-muted-foreground">
                      Nenhum comentário ainda. Comece a discussão.
                    </p>
                  )}
                  {task.comments.map((c) => {
                    const author = db.memberById(c.authorId);
                    return (
                      <div key={c.id} className="flex gap-2.5">
                        <Avatar name={author?.name ?? "?"} size={26} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12px] font-semibold">{author?.name}</span>
                            <span className="text-[10.5px] text-muted-foreground">{relativeTime(c.createdAt)}</span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] leading-relaxed text-foreground/85">{c.body}</p>
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex gap-2.5 pt-1">
                    <Avatar name={db.currentUser.name} size={26} />
                    <div className="flex-1">
                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submitComment();
                        }}
                        placeholder="Escreva um comentário… use @ para mencionar"
                        className="min-h-16 text-[12.5px]"
                      />
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Tip label="Anexar arquivo">
                            <Button variant="ghost" size="icon-sm" aria-label="Anexar"><Paperclip className="h-3.5 w-3.5" /></Button>
                          </Tip>
                          <Tip label="Mencionar">
                            <Button variant="ghost" size="icon-sm" aria-label="Mencionar"><span className="text-[13px] font-semibold">@</span></Button>
                          </Tip>
                        </div>
                        <Button size="sm" variant="brand" onClick={submitComment} disabled={!comment.trim()} className="h-7 gap-1.5">
                          <Send className="h-3 w-3" />
                          Comentar
                          <span className="ml-1 hidden text-[9px] opacity-60 sm:inline">⌘↵</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { who: db.memberById(task.assigneeIds[0] ?? "u_marina")?.name.split(" ")[0] ?? "Ana", what: "criou a tarefa", when: relativeTime(task.createdAt) },
                    { who: "Camila", what: "definiu a prioridade como urgente", when: "há 3 dias" },
                    { who: "Rafael", what: "adicionou a etiqueta segurança", when: "há 2 dias" },
                    { who: "Lívia", what: "moveu para Em andamento", when: "há 1 dia" },
                  ].map((a, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <Avatar name={a.who} size={20} />
                      <p className="text-[12px] leading-relaxed text-muted-foreground">
                        <span className="font-medium text-foreground">{a.who}</span> {a.what}
                        <span className="ml-1 text-[10.5px] text-muted-foreground/70">{a.when}</span>
                      </p>
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1.5 text-[10.5px] text-muted-foreground">
                    <ShieldCheck className="h-3 w-3 shrink-0" />
                    Registro de auditoria imutável · retenção 180 dias com anonimização de IP
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t bg-surface-2/40 px-4 py-2 text-[10.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              Alterações sincronizadas em tempo real
            </span>
            <span className="flex items-center gap-1.5">
              <Fingerprint className="h-3 w-3" />
              {task.key}
            </span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-7 items-center gap-2">
      <span className="w-[92px] shrink-0 text-[11.5px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function StatusPill({ status, onChange }: { status: string; onChange: (s: TaskStatus) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors hover:bg-accent">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLORS[status] }} />
          {db.STATUS_LABEL[status]}
          <ChevronDown className="h-2.5 w-2.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        {(Object.keys(db.STATUS_LABEL) as TaskStatus[]).map((s) => (
          <DropdownMenuItem key={s} onClick={() => onChange(s)}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLORS[s] }} />
            {db.STATUS_LABEL[s]}
            {s === status && <Check className="ml-auto !h-3 w-3" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PriorityPill({ priority, onChange }: { priority: keyof typeof PRIORITY_META; onChange: (p: keyof typeof PRIORITY_META) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors hover:bg-accent">
          <Flag className="h-2.5 w-2.5" style={{ color: PRIORITY_META[priority].color }} />
          {PRIORITY_META[priority].label}
          <ChevronDown className="h-2.5 w-2.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        {(Object.keys(PRIORITY_META) as (keyof typeof PRIORITY_META)[]).map((p) => (
          <DropdownMenuItem key={p} onClick={() => onChange(p)}>
            <Flag className="!h-3 w-3" style={{ color: PRIORITY_META[p].color }} />
            {PRIORITY_META[p].label}
            {p === priority && <Check className="ml-auto !h-3 w-3" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
