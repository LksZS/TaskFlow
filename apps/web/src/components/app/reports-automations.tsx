"use client";

import * as React from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Clock,
  Download,
  Gauge,
  Play,
  Plus,
  TrendingUp,
  Workflow,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";
import { STATUS_META, PRIORITY_META } from "@taskflow/shared";

const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 10,
  fontSize: 11,
  boxShadow: "0 12px 30px -12px rgba(15,23,42,.25)",
};

export function ReportsPage() {
  const { tasks } = useStore();
  const [range, setRange] = React.useState("30d");

  const byStatus = Object.entries(STATUS_META).map(([k, v]) => ({
    name: v.label,
    value: tasks.filter((t) => t.status === k).length,
    color: v.color,
  }));
  const byPriority = Object.entries(PRIORITY_META)
    .map(([k, v]) => ({ name: v.label, value: tasks.filter((t) => t.priority === k).length, color: v.color }))
    .filter((d) => d.value > 0);

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const overdue = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done").length;
  const throughput = db.weeklyVelocity.reduce((a, w) => a + w.completed, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Relatórios</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            Indicadores de entrega, capacidade e previsibilidade · dados agregados do workspace
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
            {["7d", "30d", "90d"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn("rounded px-2 py-0.5 text-[11px] font-medium", range === r ? "bg-card shadow-sm" : "text-muted-foreground")}
              >
                {r}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="h-3.5 w-3.5" /> Exportar CSV
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Throughput", value: throughput, delta: "+12%", up: true, hint: "tarefas concluídas em 8 semanas" },
          { label: "Lead time médio", value: "3,4d", delta: "-8%", up: true, hint: "da criação à conclusão" },
          { label: "Taxa de atraso", value: `${Math.round((overdue / Math.max(total, 1)) * 100)}%`, delta: "+2pp", up: false, hint: `${overdue} tarefas vencidas` },
          { label: "Conclusão", value: `${Math.round((done / Math.max(total, 1)) * 100)}%`, delta: "+5pp", up: true, hint: `${done} de ${total}` },
        ].map((k) => (
          <Card key={k.label} className="p-3.5">
            <p className="text-[11px] text-muted-foreground">{k.label}</p>
            <div className="mt-1 flex items-end gap-2">
              <p className="text-[24px] font-semibold leading-none tabular-nums">{k.value}</p>
              <span className={cn("mb-0.5 flex items-center gap-0.5 text-[10px] font-medium", k.up ? "text-emerald-600" : "text-rose-500")}>
                {k.up ? <ArrowUpRight className="h-2.5 w-2.5" /> : <ArrowDownRight className="h-2.5 w-2.5" />}
                {k.delta}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">{k.hint}</p>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="velocity" className="mt-5">
        <TabsList>
          <TabsTrigger value="velocity"><TrendingUp className="h-3.5 w-3.5" /> Velocidade</TabsTrigger>
          <TabsTrigger value="distribution"><BarChart3 className="h-3.5 w-3.5" /> Distribuição</TabsTrigger>
          <TabsTrigger value="workload"><Gauge className="h-3.5 w-3.5" /> Capacidade</TabsTrigger>
          <TabsTrigger value="burndown"><Activity className="h-3.5 w-3.5" /> Burndown</TabsTrigger>
        </TabsList>

        <TabsContent value="velocity">
          <div className="grid gap-3 lg:grid-cols-2">
            <Card className="p-4">
              <h3 className="text-[13px] font-semibold">Criadas × concluídas</h3>
              <p className="text-[11px] text-muted-foreground">Últimas 8 semanas · escopo do workspace</p>
              <div className="mt-3 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={db.weeklyVelocity} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <RTooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(var(--accent))" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="created" name="criadas" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={18} />
                    <Bar dataKey="completed" name="concluídas" fill="#3b66f6" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-[13px] font-semibold">Cumulative flow</h3>
              <p className="text-[11px] text-muted-foreground">Tendência de conclusão ao longo do período</p>
              <div className="mt-3 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={db.burndown} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <RTooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="ideal" name="ideal" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="real" name="real" stroke="#3b66f6" strokeWidth={2} dot={{ r: 2.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="distribution">
          <div className="grid gap-3 lg:grid-cols-2">
            <Card className="p-4">
              <h3 className="text-[13px] font-semibold">Tarefas por status</h3>
              <div className="mt-2 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={56} outerRadius={90} paddingAngle={3} strokeWidth={0}>
                      {byStatus.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <RTooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-[13px] font-semibold">Tarefas por prioridade</h3>
              <div className="mt-2 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byPriority} dataKey="value" nameKey="name" innerRadius={56} outerRadius={90} paddingAngle={3} strokeWidth={0}>
                      {byPriority.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <RTooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workload">
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Carga por espaço</h3>
            <p className="text-[11px] text-muted-foreground">Tarefas abertas e concluídas por departamento</p>
            <div className="mt-3 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={db.workloadBySpace} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="space" width={80} tick={{ fontSize: 11, fill: "hsl(var(--foreground))" }} axisLine={false} tickLine={false} />
                  <RTooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(var(--accent))" }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="total" name="total" fill="#c7d2fe" radius={[0, 4, 4, 0]} maxBarSize={18} />
                  <Bar dataKey="done" name="concluídas" fill="#3b66f6" radius={[0, 4, 4, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="burndown">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[13px] font-semibold">Burndown — Sprint 24</h3>
                <p className="text-[11px] text-muted-foreground">Ideal × real · 21 dias de sprint</p>
              </div>
              <Badge variant="warning">2 dias acima do ideal</Badge>
            </div>
            <div className="mt-3 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={db.burndown} margin={{ top: 8, right: 12, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <RTooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="ideal" name="ideal" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="real" name="real" stroke="#f43f5e" strokeWidth={2} dot={{ r: 2.5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function AutomationsPage() {
  const { automationRules, toggleAutomation } = useStore();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 lg:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Automações</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            Regras event-driven executadas pelo worker após o evento sair do outbox.
          </p>
        </div>
        <Button variant="brand" size="sm" className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Nova regra
        </Button>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {[
          { label: "Regras ativas", value: automationRules.filter((a) => a.enabled).length, hint: `de ${automationRules.length}` },
          { label: "Execuções (30d)", value: automationRules.reduce((a, r) => a + r.runs, 0).toLocaleString("pt-BR"), hint: "sem falhas" },
          { label: "Tempo economizado", value: "~38h", hint: "estimativa por ação manual evitada" },
        ].map((k) => (
          <Card key={k.label} className="p-3.5">
            <p className="text-[11px] text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-[22px] font-semibold leading-none tabular-nums">{k.value}</p>
            <p className="mt-1 text-[10.5px] text-muted-foreground">{k.hint}</p>
          </Card>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {automationRules.map((rule) => (
          <Card key={rule.id} className="flex flex-wrap items-center gap-3 p-3.5">
            <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", rule.enabled ? "bg-brand-500/12 text-brand-600" : "bg-muted text-muted-foreground")}>
              <Zap className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">{rule.name}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[9.5px]">quando</span>
                <span className="text-muted-foreground">{rule.trigger}</span>
                <span className="text-muted-foreground/40">→</span>
                <span className="rounded bg-brand-500/10 px-1.5 py-0.5 font-mono text-[9.5px] text-brand-600">então</span>
                <span className="text-muted-foreground">{rule.action}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <Play className="h-2.5 w-2.5" /> {rule.runs.toLocaleString("pt-BR")}×
              </span>
              <Switch checked={rule.enabled} onCheckedChange={() => toggleAutomation(rule.id)} />
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-900 text-white">
            <Workflow className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-[13px] font-semibold">Como funciona o pipeline</h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
              Cada mutação grava um evento no <code className="rounded bg-muted px-1 font-mono text-[10px]">OutboxEvent</code> dentro da
              mesma transação do agregado. O worker lê com <code className="rounded bg-muted px-1 font-mono text-[10px]">FOR UPDATE SKIP LOCKED</code>,
              publica no RabbitMQ e só então marca como publicado — garantindo entrega <em>at-least-once</em> com chave de idempotência.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
              {["task.created", "task.updated", "task.assigned", "comment.created", "privacy.request.created"].map((e) => (
                <code key={e} className="rounded border bg-surface-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">{e}</code>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
