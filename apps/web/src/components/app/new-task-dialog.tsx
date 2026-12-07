"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Flag, Loader2, Sparkles, UserPlus, Wand2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/data/types";
import { PRIORITY_META } from "@taskflow/shared";

const SUGGESTIONS = [
  "Revisar critérios de aceite da ATL-138",
  "Documentar contrato de evento task.updated",
  "Corrigir foco de teclado no Kanban",
];

export function NewTaskDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { createTask, members } = useStore();
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [projectId, setProjectId] = React.useState("prj_atlas");
  const [status, setStatus] = React.useState<TaskStatus>("todo");
  const [priority, setPriority] = React.useState<"urgent" | "high" | "medium" | "low" | "none">("medium");
  const [assigneeIds, setAssigneeIds] = React.useState<string[]>(["u_marina"]);
  const [dueDate, setDueDate] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setTitle("");
      setDescription("");
      setSubmitting(false);
    }
  }, [open]);

  const listId = db.taskLists.find((l) => l.projectId === projectId)?.id ?? db.taskLists[0].id;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    const id = createTask({
      title: title.trim(),
      description,
      projectId,
      listId,
      status,
      priority,
      assigneeIds,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    });
    onOpenChange(false);
    router.push(`/app/projects/${projectId}?task=${id}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 p-0">
        <form onSubmit={submit}>
          <DialogHeader className="border-b px-5 py-4">
            <div className="flex items-center gap-2">
              <DialogTitle className="text-[15px]">Nova tarefa</DialogTitle>
              <Badge variant="muted" className="font-mono text-[9px]">C</Badge>
            </div>
            <DialogDescription className="text-[12px]">
              Escopo: <span className="font-medium text-foreground">{db.workspace.name}</span> · as permissões são validadas no
              backend antes da persistência.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 px-5 py-4">
            <div>
              <Input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="O que precisa ser feito?"
                className="h-10 border-0 bg-transparent px-0 text-[16px] font-medium shadow-none focus-visible:border-0 focus-visible:ring-0"
              />
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {SUGGESTIONS.slice(0, 2).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTitle(s)}
                    className="flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 text-[10.5px] text-muted-foreground hover:border-solid hover:bg-accent"
                  >
                    <Wand2 className="h-2.5 w-2.5" />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contexto, critérios de aceite, links… (opcional)"
              className="min-h-16 text-[12.5px]"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Projeto</Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger className="h-8 text-[12.5px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {db.projects.map((p) => (
                      <SelectItem key={p.id} value={p.id} className="text-[12.5px]">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-sm" style={{ background: p.color }} />
                          {p.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
                  <SelectTrigger className="h-8 text-[12.5px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(db.STATUS_LABEL).map(([k, v]) => (
                      <SelectItem key={k} value={k} className="text-[12.5px]">
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Prioridade</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                  <SelectTrigger className="h-8 text-[12.5px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITY_META).map(([k, v]) => (
                      <SelectItem key={k} value={k} className="text-[12.5px]">
                        <span className="flex items-center gap-1.5">
                          <Flag className="h-3 w-3" style={{ color: v.color }} />
                          {v.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Prazo</Label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-8 pl-8 text-[12.5px]" />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Responsáveis</Label>
              <div className="flex flex-wrap gap-1.5">
                {members.filter((m) => m.status === "ACTIVE").slice(0, 8).map((m) => {
                  const active = assigneeIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setAssigneeIds((prev) => (prev.includes(m.id) ? prev.filter((i) => i !== m.id) : [...prev, m.id]))
                      }
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border py-0.5 pl-0.5 pr-2 text-[11.5px] transition-colors",
                        active ? "border-brand-500/40 bg-brand-500/10 text-brand-700 dark:text-brand-300" : "hover:bg-accent",
                      )}
                    >
                      <Avatar name={m.name} size={18} />
                      {m.name.split(" ")[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-dashed bg-surface-2/40 px-2.5 py-2 text-[10.5px] text-muted-foreground">
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-brand-500" />
              Ao criar: validação Zod → transação PostgreSQL com registro no outbox → evento
              <code className="mx-1 rounded bg-muted px-1 font-mono text-[9.5px]">task.created</code>
              → notificações pelo worker.
            </div>
          </div>

          <DialogFooter className="border-t bg-surface-2/30 px-5 py-3">
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="brand" size="sm" disabled={!title.trim() || submitting} className="gap-1.5">
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Criar tarefa
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
