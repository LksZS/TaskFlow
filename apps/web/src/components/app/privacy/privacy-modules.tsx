"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  FileCheck2,
  Filter,
  Globe2,
  GripVertical,
  History,
  Info,
  KeyRound,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, daysUntil, formatDate, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";
import { PrivacyHeader, PrivacyNav } from "./privacy-nav";

/* ───────────────────────────── Consentimentos ───────────────────────────── */

export function ConsentsPage() {
  const { consents, toggleConsent } = useStore();
  const optional = consents.filter((c) => !c.required);

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1100px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Consentimentos"
          description="Cada finalidade opcional tem registro versionado com data, IP, user-agent e evidência. Revogar é tão simples quanto conceder — art. 8º, §5º."
        >
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {optional.filter((c) => c.granted).length}/{optional.length} concedidos
          </Badge>
        </PrivacyHeader>

        <div className="mt-4 space-y-2">
          {consents.map((c) => (
            <Card key={c.id} className={cn("flex flex-wrap items-center gap-3 p-3.5", c.required && "bg-surface-2/40")}>
              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", c.granted ? "bg-emerald-500/12 text-emerald-600" : "bg-muted text-muted-foreground")}>
                {c.granted ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-[13px] font-semibold">{c.purpose}</p>
                  <Badge variant="muted" className="text-[9px]">{c.legalBasis}</Badge>
                  {c.required && <Badge variant="info" className="text-[9px]">essencial</Badge>}
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{c.description}</p>
                <p className="mt-1 flex items-center gap-1.5 font-mono text-[9.5px] text-muted-foreground/70">
                  <History className="h-2.5 w-2.5" /> {c.version} · atualizado {relativeTime(c.updatedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn("text-[10.5px] font-medium", c.granted ? "text-emerald-600" : "text-muted-foreground")}>
                  {c.granted ? "concedido" : "revogado"}
                </span>
                <Switch checked={c.granted} onCheckedChange={() => toggleConsent(c.id)} disabled={c.required} />
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-4 p-4">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            <div>
              <p className="text-[12px] font-semibold">Como o consentimento é registrado</p>
              <div className="mt-1.5 grid gap-1.5 text-[11px] text-muted-foreground sm:grid-cols-2">
                {[
                  "Versão exata do texto aceito (hash SHA-256)",
                  "Data e hora com fuso do titular",
                  "Endereço IP e user-agent no momento da ação",
                  "Histórico imutável de concessões e revogações",
                  "Base legal associada a cada finalidade",
                  "Efeito imediato em e-mails e telemetria",
                ].map((t) => (
                  <span key={t} className="flex items-start gap-1.5">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" strokeWidth={3} />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

/* ─────────────────────────────── Inventário ─────────────────────────────── */

export function InventoryPage() {
  const [query, setQuery] = React.useState("");
  const [expanded, setExpanded] = React.useState<string | null>(db.processingRecords[0]?.id ?? null);
  const records = db.processingRecords.filter((r) => !query || r.activity.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1200px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Registro de operações de tratamento"
          description="RoPA — inventário exigido pelo art. 37 da LGPD. Documenta finalidade, base legal, categorias de dados, titulares, destinatários, retenção e transferências internacionais."
        >
          <div className="flex items-center gap-2">
            <Badge variant="muted">{records.length} operações</Badge>
            <Button variant="outline" size="sm" className="gap-1.5"><FileCheck2 className="h-3.5 w-3.5" /> Exportar RoPA</Button>
          </div>
        </PrivacyHeader>

        <div className="mt-4 flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar atividade…" className="h-8 w-64 pl-8 text-[12px]" />
          </div>
          <Badge variant="warning" className="gap-1"><AlertTriangle className="h-3 w-3" /> 1 registro em revisão</Badge>
        </div>

        <div className="mt-3 space-y-2">
          {records.map((r) => {
            const open = expanded === r.id;
            return (
              <Card key={r.id} className={cn("overflow-hidden transition-colors", open && "border-brand-500/30")}>
                <button onClick={() => setExpanded(open ? null : r.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <ClipboardList className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">{r.activity}</p>
                    <p className="truncate text-[10.5px] text-muted-foreground">{r.purpose}</p>
                  </div>
                  <Badge variant={r.controller === "CLIENT" ? "info" : "purple"} className="hidden shrink-0 text-[9px] sm:inline-flex">
                    {r.controller === "CLIENT" ? "controlador: cliente" : "controlador: taskflow"}
                  </Badge>
                  <Badge variant={r.status === "ACTIVE" ? "success" : "warning"} className="shrink-0 text-[9px]">
                    {r.status === "ACTIVE" ? "ativo" : "em revisão"}
                  </Badge>
                  <ChevronRight className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")} />
                </button>
                {open && (
                  <div className="border-t bg-surface-2/30 px-4 py-3">
                    <div className="grid gap-3 text-[11.5px] sm:grid-cols-2 lg:grid-cols-3">
                      <Field label="Base legal" value={r.legalBasis} />
                      <Field label="Retenção" value={r.retention} />
                      <Field
                        label="Transferência internacional"
                        value={r.internationalTransfer ? "Sim — cláusulas contratuais padrão" : "Não — dados no Brasil"}
                        icon={<Globe2 className="h-3 w-3" />}
                      />
                      <Field label="Categorias de dados" value={r.dataCategories.join(" · ")} />
                      <Field label="Titulares" value={r.subjects.join(" · ")} />
                      <Field label="Destinatários" value={r.recipients.join(" · ")} />
                    </div>
                    <div className="mt-2.5 flex items-center gap-1.5 rounded-md border border-dashed px-2 py-1.5 text-[10px] text-muted-foreground">
                      <Lock className="h-2.5 w-2.5" />
                      Medidas de segurança: RBAC por escopo, criptografia em repouso, auditoria de acesso, backup testado.
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <p className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 flex items-start gap-1 text-[11px] leading-relaxed">{icon}{value}</p>
    </div>
  );
}

/* ─────────────────────────────── Retenção ─────────────────────────────── */

export function RetentionPage() {
  const { retention, toggleRetention } = useStore();

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1100px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Retenção e descarte"
          description="Políticas por categoria com execução automática pelo worker. Todo descarte é registrado; anonimização preserva integridade referencial."
        >
          <Button variant="outline" size="sm" className="gap-1.5"><RefreshCw className="h-3.5 w-3.5" /> Rodar políticas agora</Button>
        </PrivacyHeader>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {[
            { label: "Políticas ativas", value: retention.filter((r) => r.enabled).length },
            { label: "Próxima execução", value: "hoje 03:00" },
            { label: "Último descarte", value: "1.204 registros" },
          ].map((k) => (
            <Card key={k.label} className="p-3.5">
              <p className="text-[11px] text-muted-foreground">{k.label}</p>
              <p className="mt-1 text-[18px] font-semibold tabular-nums">{k.value}</p>
            </Card>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border bg-card">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b bg-surface-2/40 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-2">Categoria</th>
                <th className="px-3 py-2">Retenção</th>
                <th className="px-3 py-2">Ação</th>
                <th className="px-3 py-2">Base legal</th>
                <th className="px-3 py-2">Última execução</th>
                <th className="px-3 py-2">Ativa</th>
              </tr>
            </thead>
            <tbody>
              {retention.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-accent/40">
                  <td className="px-4 py-2.5">
                    <p className="font-mono text-[11.5px] font-medium">{r.category}</p>
                  </td>
                  <td className="px-3 py-2.5 text-[11.5px] tabular-nums">{r.retentionDays} dias</td>
                  <td className="px-3 py-2.5">
                    <Badge variant={r.action === "DELETE" ? "danger" : r.action === "ANONYMIZE" ? "purple" : "info"} className="text-[9px]">
                      {r.action === "DELETE" ? "excluir" : r.action === "ANONYMIZE" ? "anonimizar" : "arquivar"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-[10.5px] text-muted-foreground">{r.legalBasis}</td>
                  <td className="px-3 py-2.5 text-[10.5px] text-muted-foreground">{relativeTime(r.lastRunAt)}</td>
                  <td className="px-3 py-2.5"><Switch checked={r.enabled} onCheckedChange={() => toggleRetention(r.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Card className="mt-3 p-3.5">
          <div className="flex items-start gap-2.5">
            <Timer className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              O worker de retenção roda diariamente às 03:00 (America/Sao_Paulo), em lotes de 1.000 registros, com métricas exportadas para o Application Insights. Falhas geram alerta no canal de segurança e retry com backoff.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}

/* ─────────────────────────────── Incidentes ─────────────────────────────── */

export function IncidentsPage() {
  const { incidents, addIncidentNote } = useStore();
  const [selected, setSelected] = React.useState(incidents[0]?.id ?? "");
  const [note, setNote] = React.useState("");
  const [noteType, setNoteType] = React.useState("INVESTIGATION");
  const incident = incidents.find((i) => i.id === selected) ?? incidents[0];
  const deadline = incident ? daysUntil(incident.deadline) : 0;

  const addNote = () => {
    if (!note.trim()) return;
    addIncidentNote(incident.id, note.trim(), noteType);
    setNote("");
  };

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1300px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Gestão de incidentes de segurança"
          description="Registro, classificação, contenção e comunicação. O prazo de 3 dias úteis da Resolução CD/ANPD nº 15/2024 é calculado automaticamente."
        >
          <Button variant="brand" size="sm" className="gap-1.5"><Plus className="h-3.5 w-3.5" /> Registrar incidente</Button>
        </PrivacyHeader>

        <div className="mt-4 flex flex-wrap items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[.05] px-3.5 py-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div className="flex-1">
            <p className="text-[11.5px] font-semibold">Obrigação legal de comunicação</p>
            <p className="text-[10.5px] leading-relaxed text-muted-foreground">
              Incidentes confirmados que possam acarretar risco ou dano relevante devem ser comunicados à ANPD e aos titulares afetados em até <strong className="text-foreground">3 dias úteis</strong>. Mantenha a trilha atualizada: ela é a prova de diligência.
            </p>
          </div>
          <Link href="/legal/privacidade"><Button variant="outline" size="sm" className="h-7 text-[11px]">Plano de resposta</Button></Link>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-1.5">
            {incidents.map((i) => (
              <button
                key={i.id}
                onClick={() => setSelected(i.id)}
                className={cn(
                  "w-full rounded-xl border bg-card p-3 text-left transition-all hover:shadow-card",
                  selected === i.id && "border-brand-500/50 shadow-[0_0_0_1px_rgba(59,102,246,.2)]",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] font-medium">{i.protocol}</span>
                  <Badge variant={i.severity === "CRITICAL" ? "danger" : i.severity === "HIGH" ? "warning" : "info"} className="text-[9px]">
                    {i.severity === "CRITICAL" ? "crítico" : i.severity === "HIGH" ? "alto" : i.severity === "MEDIUM" ? "médio" : "baixo"}
                  </Badge>
                  <Badge variant={i.status === "CLOSED" ? "success" : "purple"} className="ml-auto text-[9px]">
                    {i.status === "OPEN" ? "aberto" : i.status === "CONTAINED" ? "contido" : i.status === "ERADICATED" ? "erradicado" : "encerrado"}
                  </Badge>
                </div>
                <p className="mt-1 text-[12.5px] font-semibold">{i.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[10.5px] text-muted-foreground">{i.description}</p>
                <div className="mt-1.5 flex items-center gap-2 text-[9.5px] text-muted-foreground">
                  <span>detectado {relativeTime(i.detectedAt)}</span>
                  {i.anpdNotified && <Badge variant="success" className="text-[8.5px]">ANPD notificada</Badge>}
                </div>
              </button>
            ))}
          </div>

          {incident && (
            <Card className="h-fit overflow-hidden">
              <div className="border-b px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold">{incident.protocol}</span>
                  <Badge variant={incident.anpdNotified ? "success" : "warning"} className="ml-auto text-[9px]">
                    {incident.anpdNotified ? "ANPD notificada" : "notificação pendente"}
                  </Badge>
                </div>
                <h2 className="mt-1 text-[14px] font-semibold">{incident.title}</h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{incident.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-b px-4 py-3 sm:grid-cols-4">
                <Field label="Ocorrido" value={formatDate(incident.occurredAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })} />
                <Field label="Detectado" value={formatDate(incident.detectedAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })} />
                <Field label="Titulares afetados" value={String(incident.affectedSubjects)} />
                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">Prazo ANPD</p>
                  <p className={cn("mt-0.5 text-[11px] font-medium", deadline < 1 ? "text-rose-600" : "text-foreground")}>
                    {deadline > 0 ? `${deadline} dias úteis` : "vencido"}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Linha do tempo</p>
                  <Badge variant="muted" className="text-[9px]">{incident.timeline.length} eventos</Badge>
                </div>
                <div className="relative space-y-3 pl-4">
                  <span className="absolute inset-y-1 left-[5px] w-px bg-border" />
                  {incident.timeline.map((t) => (
                    <div key={t.id} className="relative">
                      <span className="absolute -left-4 top-1 h-2.5 w-2.5 rounded-full border-2 border-background bg-brand-500" />
                      <p className="text-[11px] font-semibold capitalize">{t.type.toLowerCase()}</p>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">{t.note}</p>
                      <p className="text-[9.5px] text-muted-foreground/70">{relativeTime(t.at)}</p>
                    </div>
                  ))}
                </div>

                <Separator className="my-3" />

                <Label className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Adicionar registro</Label>
                <div className="mt-1.5 flex gap-2">
                  <Select value={noteType} onValueChange={setNoteType}>
                    <SelectTrigger className="h-8 w-[130px] text-[11px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["INVESTIGATION", "CONTAINMENT", "CORRECTION", "NOTIFICATION", "CLOSURE"].map((t) => (
                        <SelectItem key={t} value={t} className="text-[11.5px] capitalize">{t.toLowerCase()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Descreva a ação, evidência ou decisão…"
                    className="min-h-8 flex-1 resize-none text-[11.5px]"
                    rows={1}
                  />
                  <Button size="sm" className="h-8 shrink-0" onClick={addNote} disabled={!note.trim()}>
                    Registrar
                  </Button>
                </div>
                <p className="mt-1.5 flex items-center gap-1 text-[9.5px] text-muted-foreground">
                  <Lock className="h-2.5 w-2.5" /> Registros são imutáveis e assinados com autor e timestamp.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────── Auditoria ─────────────────────────────── */

export function AuditPage() {
  const { theme, toggleTheme } = useStore();
  const [query, setQuery] = React.useState("");
  const [result, setResult] = React.useState("all");

  const filtered = db.auditLog.filter(
    (a) => (result === "all" || a.result === result) && (!query || `${a.action} ${a.actorName} ${a.entity}`.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1300px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Trilha de auditoria"
          description="Registro imutável de ações sensíveis com ator, IP, user-agent e resultado. Base para prestação de contas (art. 6º, X) e resposta a notificações da ANPD."
        >
          <div className="flex items-center gap-2">
            <Badge variant="muted" className="gap-1"><BookOpen className="h-3 w-3" /> {db.auditLog.length} eventos</Badge>
            <Button variant="outline" size="sm" className="gap-1.5"><FileCheck2 className="h-3.5 w-3.5" /> Exportar</Button>
          </div>
        </PrivacyHeader>

        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[
            { label: "Tentativas bloqueadas", value: db.auditLog.filter((a) => a.result === "DENIED").length, tone: "text-rose-600" },
            { label: "Eventos hoje", value: 4, tone: "text-brand-600" },
            { label: "Retenção configurada", value: "180d", tone: "text-muted-foreground" },
            { label: "Integridade", value: "verificada", tone: "text-emerald-600" },
          ].map((k) => (
            <Card key={k.label} className="p-3.5">
              <p className="text-[11px] text-muted-foreground">{k.label}</p>
              <p className={cn("mt-1 text-[18px] font-semibold tabular-nums", k.tone)}>{k.value}</p>
            </Card>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar ação, ator ou entidade…" className="h-8 w-72 pl-8 text-[12px]" />
          </div>
          <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
            {["all", "SUCCESS", "DENIED"].map((r) => (
              <button
                key={r}
                onClick={() => setResult(r)}
                className={cn("rounded px-2 py-0.5 text-[11px] font-medium", result === r ? "bg-card shadow-sm" : "text-muted-foreground")}
              >
                {r === "all" ? "Todos" : r === "SUCCESS" ? "Sucesso" : "Negado"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border bg-card">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b bg-surface-2/40 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-2">Quando</th>
                <th className="px-3 py-2">Ator</th>
                <th className="px-3 py-2">Ação</th>
                <th className="px-3 py-2">Entidade</th>
                <th className="px-3 py-2">IP</th>
                <th className="px-3 py-2">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-b last:border-0 hover:bg-accent/40">
                  <td className="whitespace-nowrap px-4 py-2 text-[10.5px] text-muted-foreground">
                    {formatDate(a.at, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <Avatar name={a.actorName} size={18} />
                      <span className="text-[11.5px]">{a.actorName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2"><code className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">{a.action}</code></td>
                  <td className="px-3 py-2 text-[11px] text-muted-foreground">{a.entity}</td>
                  <td className="px-3 py-2 font-mono text-[10.5px] text-muted-foreground">{a.ip}</td>
                  <td className="px-3 py-2">
                    <Badge variant={a.result === "SUCCESS" ? "success" : "danger"} className="text-[9px]">
                      {a.result === "SUCCESS" ? "sucesso" : "negado"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Card className="mt-3 p-3.5">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Detecção de anomalia:</strong> 3 tentativas de login bloqueadas do IP 45.171.201.33 às 03:12. Rate limit aplicado por tenant e por conta; o titular foi notificado por e-mail e a sessão suspeita foi impedida de ser criada.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
