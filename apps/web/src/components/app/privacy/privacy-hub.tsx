"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  ChevronRight,
  ClipboardList,
  Download,
  FileCheck2,
  Gavel,
  Info,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";
import { LGPD_PRINCIPLES } from "@taskflow/shared";
import { PrivacyHeader, PrivacyNav } from "./privacy-nav";

const RIGHTS_ICON: Record<string, React.ElementType> = {
  ACCESS: UserCheck,
  EXPORT: Download,
  CORRECTION: FileCheck2,
  DELETION: Lock,
  ANONYMIZATION: ShieldCheck,
  CONSENT_REVOKE: Scale,
  SHARING_INFO: Info,
  AUTOMATED_REVIEW: Sparkles,
};

export function PrivacyHub() {
  const { privacyRequests, consents, incidents, retention } = useStore();
  const open = privacyRequests.filter((r) => !["COMPLETED", "REJECTED"].includes(r.status));
  const onTime = privacyRequests.filter((r) => r.status === "COMPLETED").length;
  const granted = consents.filter((c) => c.granted && !c.required).length;
  const optional = consents.filter((c) => !c.required).length;
  const enabledPolicies = retention.filter((r) => r.enabled).length;
  const openIncidents = incidents.filter((i) => i.status !== "CLOSED").length;

  const compliance = [
    { label: "Política de Privacidade publicada", done: true },
    { label: "Inventário de tratamento (RoPA) revisado", done: true },
    { label: "Consentimentos versionados e com evidência", done: true },
    { label: "Políticas de retenção ativas", done: enabledPolicies >= 5 },
    { label: "Plano de resposta a incidentes testado", done: true },
    { label: "MFA obrigatório para administradores", done: true },
    { label: "RIPD para operações de alto risco", done: false },
    { label: "Contratos de operadores com cláusulas LGPD", done: true },
  ];
  const score = Math.round((compliance.filter((c) => c.done).length / compliance.length) * 100);

  return (
    <>
      <PrivacyNav />
      <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7">
        <PrivacyHeader
          title="Privacidade & Compliance"
          description="Central de governança de dados pessoais: direitos dos titulares, inventário de tratamento, retenção, incidentes e auditoria — com trilha de evidências."
        >
          <div className="flex items-center gap-2">
            <Badge variant="success" className="gap-1"><ShieldCheck className="h-3 w-3" /> LGPD 13.709/2018</Badge>
            <Badge variant="muted">ANPD Res. 15/2024</Badge>
          </div>
        </PrivacyHeader>

        {/* score + quick metrics */}
        <div className="mt-4 grid gap-3 xl:grid-cols-[1.3fr_2fr]">
          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/[.07] blur-2xl" />
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/12 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold">Índice de conformidade</p>
                <p className="text-[10.5px] text-muted-foreground">autoavaliação baseada em evidências</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-[26px] font-semibold leading-none tabular-nums text-emerald-600">{score}%</p>
              </div>
            </div>
            <Progress value={score} className="mt-3 h-1.5" indicatorClassName="bg-emerald-500" />
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5">
              {compliance.map((c) => (
                <div key={c.label} className="flex items-start gap-1.5">
                  <span className={cn("mt-0.5 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full", c.done ? "bg-emerald-500 text-white" : "border border-dashed text-muted-foreground")}>
                    {c.done ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : <span className="text-[8px]">·</span>}
                  </span>
                  <span className={cn("text-[10.5px] leading-snug", !c.done && "text-muted-foreground")}>{c.label}</span>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-2">
            {[
              { label: "Solicitações abertas", value: open.length, hint: "SLA legal: 15 dias", href: "/app/privacy/requests", icon: Download, tone: "text-brand-600 bg-brand-500/10", alert: open.some((r) => daysUntil(r.slaDeadline) < 5) },
              { label: "Consentimentos opcionais", value: `${granted}/${optional}`, hint: "todos versionados", href: "/app/privacy/consents", icon: Scale, tone: "text-violet-600 bg-violet-500/10" },
              { label: "Incidentes abertos", value: openIncidents, hint: "prazo ANPD: 3 dias úteis", href: "/app/privacy/incidents", icon: Gavel, tone: "text-amber-600 bg-amber-500/10", alert: openIncidents > 0 },
              { label: "Políticas de retenção", value: enabledPolicies, hint: "executadas pelo worker", href: "/app/privacy/retention", icon: Timer, tone: "text-sky-600 bg-sky-500/10" },
            ].map((k, i) => (
              <motion.div key={k.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={k.href} className="group flex h-full flex-col justify-between rounded-xl border bg-card p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-card">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground">{k.label}</p>
                    <span className={cn("grid h-6 w-6 place-items-center rounded-md", k.tone)}>
                      <k.icon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-[22px] font-semibold leading-none tabular-nums">{String(k.value).padStart(2, "0")}</p>
                  <p className={cn("mt-1 flex items-center gap-1 text-[10px]", k.alert ? "font-medium text-amber-600" : "text-muted-foreground")}>
                    {k.hint}
                    <ArrowUpRight className="ml-auto h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-60" />
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* pending actions */}
        <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <h2 className="text-[13px] font-semibold">Ações pendentes</h2>
              <Link href="/app/privacy/requests" className="text-[11px] font-medium text-brand-600 hover:underline dark:text-brand-400">Ver todas</Link>
            </div>
            <div className="divide-y">
              {privacyRequests.filter((r) => !["COMPLETED", "REJECTED"].includes(r.status)).map((r) => {
                const member = db.memberById(r.memberId);
                const remaining = daysUntil(r.slaDeadline);
                const right = db.RIGHT_LABEL[r.right] ?? r.right;
                return (
                  <Link key={r.id} href="/app/privacy/requests" className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent/50">
                    <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg", remaining < 5 ? "bg-rose-500/12 text-rose-600" : "bg-muted text-muted-foreground")}>
                      {React.createElement(RIGHTS_ICON[r.right] ?? Info, { className: "h-3.5 w-3.5" })}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium">{right} · {r.protocol}</p>
                      <p className="truncate text-[10.5px] text-muted-foreground">
                        {member?.name} · solicitado {formatDate(r.requestedAt)}
                      </p>
                    </div>
                    <Badge variant={remaining < 5 ? "danger" : remaining < 10 ? "warning" : "muted"} className="shrink-0 text-[9px]">
                      {remaining} dias
                    </Badge>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
                  </Link>
                );
              })}
              {open.length === 0 && <div className="px-4 py-8 text-center text-[12px] text-muted-foreground">Nenhuma solicitação aberta.</div>}
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-[13px] font-semibold">Papéis de tratamento</h2>
            </div>
            <div className="mt-3 space-y-2.5">
              <div className="rounded-lg border bg-surface-2/50 p-2.5">
                <p className="text-[11px] font-semibold">Nexa Digital · Controlador</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                  Dados dos colaboradores, tarefas, comentários e anexos do workspace.
                </p>
              </div>
              <div className="rounded-lg border bg-surface-2/50 p-2.5">
                <p className="text-[11px] font-semibold">TaskFlow · Operador</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                  Trata os dados conforme instruções do controlador, com salvaguardas contratuais.
                </p>
              </div>
              <div className="rounded-lg border bg-surface-2/50 p-2.5">
                <p className="text-[11px] font-semibold">TaskFlow · Controlador independente</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                  Cadastro, faturamento e relacionamento comercial da própria conta.
                </p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              A definição depende das operações reais, não do rótulo contratual.
            </p>
          </Card>
        </div>

        {/* 10 principles */}
        <Card className="mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b px-4 py-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-[13px] font-semibold">Dez princípios do art. 6º aplicados</h2>
            </div>
            <Link href="/legal/privacidade" className="text-[11px] text-muted-foreground hover:text-foreground">Política completa</Link>
          </div>
          <div className="grid divide-y sm:grid-cols-2 sm:divide-x lg:grid-cols-5 lg:divide-y-0">
            {LGPD_PRINCIPLES.map((p) => (
              <div key={p.key} className="p-3">
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{p.label}</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">{p.description}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* modules */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/app/privacy/requests", icon: Download, title: "Data Subject Requests", body: "Fluxo de DSAR com verificação de identidade, prazos e evidências.", stat: `${privacyRequests.length} registros` },
            { href: "/app/privacy/consents", icon: Scale, title: "Consentimentos", body: "Versionamento de cada concessão e revogação com IP e user-agent.", stat: `${consents.length} finalidades` },
            { href: "/app/privacy/inventory", icon: ClipboardList, title: "Registro de tratamento", body: "RoPA com base legal, categorias, destinatários e transferência internacional.", stat: `${db.processingRecords.length} operações` },
            { href: "/app/privacy/retention", icon: Timer, title: "Retenção", body: "Exclusão, anonimização ou arquivamento agendados por categoria.", stat: `${retention.length} políticas` },
            { href: "/app/privacy/incidents", icon: Gavel, title: "Incidentes", body: "Protocolo, gravidade, contenção e comunicação à ANPD em 3 dias úteis.", stat: `${incidents.length} registros` },
            { href: "/app/privacy/audit", icon: BookOpen, title: "Auditoria", body: "Trilha imutável de acessos e alterações com IP e resultado.", stat: `${db.auditLog.length} eventos` },
          ].map((m) => (
            <Link key={m.href} href={m.href} className="group flex gap-3 rounded-xl border bg-card p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-card">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground group-hover:bg-brand-500/10 group-hover:text-brand-600">
                <m.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold">{m.title}</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">{m.body}</p>
                <p className="mt-1 font-mono text-[9.5px] text-muted-foreground/70">{m.stat}</p>
              </div>
              <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground/30 group-hover:text-foreground/60" />
            </Link>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[.04] px-4 py-3">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <p className="text-[11.5px] text-muted-foreground">
            <span className="font-medium text-foreground">Dados hospedados no Brasil</span> — região Brazil South · criptografia em repouso AES-256 · transferências internacionais documentadas no inventário.
          </p>
          <Link href="/app/privacy/inventory" className="ml-auto flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Ver salvaguardas <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </>
  );
}
