"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileDown,
  FileText,
  Fingerprint,
  Info,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { cn, daysUntil, formatDate, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";
import { DATA_SUBJECT_RIGHTS } from "@taskflow/shared";
import { PrivacyHeader, PrivacyNav } from "./privacy-nav";

const STATUS_VARIANT: Record<string, "default" | "info" | "success" | "warning" | "danger" | "muted" | "purple"> = {
  RECEIVED: "muted",
  IDENTITY_CHECK: "warning",
  IN_PROGRESS: "info",
  AWAITING_USER: "purple",
  COMPLETED: "success",
  REJECTED: "danger",
};

const STEPS = ["RECEIVED", "IDENTITY_CHECK", "IN_PROGRESS", "COMPLETED"] as const;

export function PrivacyRequestsPage() {
  const { privacyRequests, advancePrivacyRequest, createPrivacyRequest } = useStore();
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<string>(privacyRequests[0]?.id ?? "");
  const [newOpen, setNewOpen] = React.useState(false);
  const [right, setRight] = React.useState("ACCESS");
  const [details, setDetails] = React.useState("");
  const [scope, setScope] = React.useState<"ACCOUNT" | "WORKSPACE">("ACCOUNT");
  const [confirmIdentity, setConfirmIdentity] = React.useState(false);

  const filtered = privacyRequests.filter(
    (r) =>
      (statusFilter === "all" || r.status === statusFilter) &&
      (!query || `${r.protocol} ${r.details}`.toLowerCase().includes(query.toLowerCase())),
  );

  const request = privacyRequests.find((r) => r.id === selected) ?? filtered[0];
  const member = request ? db.memberById(request.memberId) : null;
  const remaining = request ? daysUntil(request.slaDeadline) : 0;
  const stepIndex = request ? Math.max(STEPS.indexOf(request.status as (typeof STEPS)[number]), 0) : 0;

  const submit = () => {
    if (!confirmIdentity || details.trim().length < 10) return;
    const protocol = createPrivacyRequest({ right, details, scope });
    setNewOpen(false);
    setDetails("");
    setConfirmIdentity(false);
    void protocol;
  };

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Solicitações do titular (DSAR)"
          description="Exercício dos direitos do art. 18. Cada solicitação tem protocolo único, verificação de identidade, prazo e trilha de evidências."
        >
          <Dialog open={newOpen} onOpenChange={setNewOpen}>
            <DialogTrigger asChild>
              <Button variant="brand" size="sm" className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Nova solicitação
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Registrar solicitação de titular</DialogTitle>
                <DialogDescription>
                  Você está autenticado como <span className="font-medium text-foreground">{db.currentUser.name}</span>. Um protocolo será gerado e a solicitação entra no SLA legal de 15 dias.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Direito requerido</Label>
                  <Select value={right} onValueChange={setRight}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DATA_SUBJECT_RIGHTS.map((r) => (
                        <SelectItem key={r.key} value={r.key}>
                          {r.label} <span className="ml-1 text-[10px] text-muted-foreground">({r.article})</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Escopo</Label>
                  <div className="flex gap-2">
                    {(["ACCOUNT", "WORKSPACE"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setScope(s)}
                        className={cn(
                          "flex-1 rounded-lg border px-2 py-1.5 text-left text-[11.5px] transition-colors",
                          scope === s ? "border-brand-500/50 bg-brand-500/[.06]" : "hover:bg-accent",
                        )}
                      >
                        <span className="font-medium">{s === "ACCOUNT" ? "Minha conta" : "Workspace"}</span>
                        <span className="block text-[10px] text-muted-foreground">
                          {s === "ACCOUNT" ? "dados vinculados ao meu perfil" : "dados da organização Nexa Digital"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Detalhes da solicitação</Label>
                  <Textarea value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Descreva o que você precisa. Ex.: quero uma cópia dos meus comentários e arquivos enviados." />
                </div>
                <label className="flex items-start gap-2 rounded-lg border bg-surface-2/40 p-2.5">
                  <Checkbox checked={confirmIdentity} onCheckedChange={(v) => setConfirmIdentity(!!v)} className="mt-0.5" />
                  <span className="text-[11px] leading-relaxed text-muted-foreground">
                    Confirmo minha identidade via sessão autenticada + MFA e declaro que as informações são verdadeiras.
                    <span className="mt-0.5 block text-[10px]">Para exclusão, a verificação adicional por e-mail é obrigatória.</span>
                  </span>
                </label>
              </div>
              <DialogFooter>
                <Button variant="ghost" size="sm" onClick={() => setNewOpen(false)}>Cancelar</Button>
                <Button variant="brand" size="sm" onClick={submit} disabled={!confirmIdentity || details.trim().length < 10}>
                  Registrar solicitação
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </PrivacyHeader>

        {/* SLA summary */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[
            { label: "Dentro do SLA", value: privacyRequests.filter((r) => daysUntil(r.slaDeadline) >= 0 && r.status !== "COMPLETED").length, tone: "text-emerald-600", icon: CheckCircle2 },
            { label: "Próximas do vencimento", value: privacyRequests.filter((r) => daysUntil(r.slaDeadline) < 5 && daysUntil(r.slaDeadline) >= 0 && r.status !== "COMPLETED").length, tone: "text-amber-600", icon: Timer },
            { label: "Fora do SLA", value: privacyRequests.filter((r) => daysUntil(r.slaDeadline) < 0 && r.status !== "COMPLETED").length, tone: "text-rose-600", icon: AlertTriangle },
            { label: "Tempo médio de resposta", value: "4,2d", tone: "text-brand-600", icon: Clock },
          ].map((k) => (
            <Card key={k.label} className="p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-muted-foreground">{k.label}</p>
                <k.icon className={cn("h-3.5 w-3.5", k.tone)} />
              </div>
              <p className={cn("mt-1.5 text-[22px] font-semibold leading-none tabular-nums", k.tone)}>{k.value}</p>
            </Card>
          ))}
        </div>

        <div className="mt-4 grid gap-3 xl:grid-cols-[1.1fr_1.4fr]">
          {/* list */}
          <div>
            <div className="flex items-center gap-2 pb-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar protocolo…" className="h-8 pl-8 text-[12px]" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-8 w-[150px] text-[11.5px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  {Object.entries(db.PROCESSING_STATUS_LABEL).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              {filtered.map((r) => {
                const m = db.memberById(r.memberId);
                const active = request?.id === r.id;
                const d = daysUntil(r.slaDeadline);
                return (
                  <button
                    key={r.id}
                    onClick={() => setSelected(r.id)}
                    className={cn(
                      "w-full rounded-xl border bg-card p-3 text-left transition-all hover:shadow-card",
                      active && "border-brand-500/50 shadow-[0_0_0_1px_rgba(59,102,246,.2)]",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10.5px] font-medium">{r.protocol}</span>
                      <Badge variant={STATUS_VARIANT[r.status]} className="text-[9px]">{db.PROCESSING_STATUS_LABEL[r.status]}</Badge>
                      <span className={cn("ml-auto flex items-center gap-1 text-[10px]", d < 5 && r.status !== "COMPLETED" ? "font-medium text-rose-600" : "text-muted-foreground")}>
                        <Timer className="h-2.5 w-2.5" />
                        {r.status === "COMPLETED" ? "concluída" : `${d}d`}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[12.5px] font-medium">{db.RIGHT_LABEL[r.right]}</p>
                    <div className="mt-1 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                      <span>{m?.name}</span>
                      <span>·</span>
                      <span>{relativeTime(r.requestedAt)}</span>
                      <span>·</span>
                      <span>{r.scope === "ACCOUNT" ? "conta" : "workspace"}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* detail */}
          {request && (
            <Card className="h-fit overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
                <div>
                  <p className="font-mono text-[12px] font-semibold">{request.protocol}</p>
                  <p className="text-[10.5px] text-muted-foreground">{db.RIGHT_LABEL[request.right]}</p>
                </div>
                <Badge variant={STATUS_VARIANT[request.status]} className="ml-auto">{db.PROCESSING_STATUS_LABEL[request.status]}</Badge>
                {request.status !== "COMPLETED" && (
                  <Button size="sm" variant="brand" className="h-7 gap-1 text-[11px]" onClick={() => advancePrivacyRequest(request.id)}>
                    Avançar etapa <ArrowRight className="h-3 w-3" />
                  </Button>
                )}
              </div>

              <div className="px-4 py-3">
                {/* stepper */}
                <div className="flex items-center gap-1">
                  {STEPS.map((s, i) => {
                    const done = i < stepIndex || request.status === "COMPLETED";
                    const current = i === stepIndex && request.status !== "COMPLETED";
                    return (
                      <React.Fragment key={s}>
                        <div className="flex flex-1 flex-col items-center gap-1">
                          <span
                            className={cn(
                              "grid h-5 w-5 place-items-center rounded-full border text-[9px] font-semibold",
                              done && "border-emerald-500 bg-emerald-500 text-white",
                              current && "border-brand-500 bg-brand-500/10 text-brand-600 ring-2 ring-brand-500/20",
                              !done && !current && "text-muted-foreground",
                            )}
                          >
                            {done ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : i + 1}
                          </span>
                          <span className={cn("text-center text-[8.5px] leading-tight", current ? "font-medium text-foreground" : "text-muted-foreground")}>
                            {db.PROCESSING_STATUS_LABEL[s]}
                          </span>
                        </div>
                        {i < STEPS.length - 1 && <div className={cn("mb-4 h-px flex-1", done ? "bg-emerald-500" : "bg-border")} />}
                      </React.Fragment>
                    );
                  })}
                </div>

                <Separator className="my-3" />

                <div className="grid gap-2 text-[11.5px] sm:grid-cols-2">
                  <InfoRow label="Titular" value={member?.name ?? "—"} sub={member?.email} />
                  <InfoRow label="Escopo" value={request.scope === "ACCOUNT" ? "Conta do titular" : "Workspace Nexa Digital"} />
                  <InfoRow label="Solicitado em" value={formatDate(request.requestedAt, { day: "2-digit", month: "short", year: "numeric" })} />
                  <InfoRow
                    label="Prazo legal"
                    value={formatDate(request.slaDeadline, { day: "2-digit", month: "short", year: "numeric" })}
                    sub={request.status === "COMPLETED" ? "concluída" : `${remaining} dias restantes`}
                    danger={remaining < 5 && request.status !== "COMPLETED"}
                  />
                </div>

                <div className="mt-3 rounded-lg bg-surface-2/60 p-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Descrição</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed">{request.details}</p>
                </div>

                {request.resolution && (
                  <div className="mt-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[.05] p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Resolução
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed">{request.resolution}</p>
                  </div>
                )}

                {request.right === "EXPORT" && (
                  <div className="mt-2 rounded-lg border p-2.5">
                    <div className="flex items-center gap-2">
                      <FileDown className="h-3.5 w-3.5 text-brand-500" />
                      <p className="text-[11px] font-medium">Pacote de exportação</p>
                      <Badge variant={request.status === "COMPLETED" ? "success" : "warning"} className="ml-auto text-[9px]">
                        {request.status === "COMPLETED" ? "entregue" : "em preparação"}
                      </Badge>
                    </div>
                    <div className="mt-1.5">
                      <Progress value={request.status === "COMPLETED" ? 100 : 72} className="h-1" indicatorClassName="bg-brand-500" />
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span>JSON + CSV · 4.812 registros</span>
                      <span className="ml-auto">expira em 7 dias</span>
                    </div>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Button variant="outline" size="sm" className="h-7 gap-1 text-[11px]"><FileText className="h-3 w-3" /> Gerar relatório</Button>
                  <Button variant="outline" size="sm" className="h-7 gap-1 text-[11px]"><Download className="h-3 w-3" /> Baixar evidências</Button>
                  <Button variant="ghost" size="sm" className="h-7 gap-1 text-[11px]"><Fingerprint className="h-3 w-3" /> Ver trilha</Button>
                </div>

                <div className="mt-3 flex items-start gap-1.5 rounded-md bg-muted/60 px-2 py-1.5 text-[10px] text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" />
                  Verificação de identidade concluída com sessão autenticada + MFA. Evidências anexadas ao DataProcessingRecord.
                </div>
              </div>
            </Card>
          )}
        </div>

        <Card className="mt-4 p-4">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            <div>
              <p className="text-[12px] font-semibold">Base normativa</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                <strong className="font-medium text-foreground">Art. 18 da LGPD</strong> garante acesso, correção, anonimização, bloqueio, eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento. O atendimento deve ocorrer em até 15 dias corridos, com prorrogação apenas por justificativa expressa. Requisições duplicadas ou infundadas podem ser recusadas com motivação.
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DATA_SUBJECT_RIGHTS.map((r) => (
                  <Badge key={r.key} variant="muted" className="text-[9px] font-normal">{r.label} · {r.article}</Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function InfoRow({ label, value, sub, danger }: { label: string; value: string; sub?: string; danger?: boolean }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className={cn("text-[11.5px] font-medium", danger && "text-rose-600")}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  );
}
