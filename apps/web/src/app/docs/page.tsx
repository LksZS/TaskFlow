import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Braces,
  Cloud,
  Database,
  GitBranch,
  Layers,
  Lock,
  Network,
  Radio,
  Server,
  ShieldCheck,
  Workflow,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Documentação técnica",
  description: "Arquitetura, API, modelo de dados e conformidade LGPD do TaskFlow.",
};

const MODULES = [
  { name: "auth", desc: "Login, registro, MFA (TOTP), sessões e refresh rotativo com detecção de reuso.", icon: Lock },
  { name: "users", desc: "Perfil, preferências e listagem de membros escopada por workspace.", icon: LayerIcon },
  { name: "workspaces", desc: "Organizações, planos, seats e convites com expiração.", icon: Layers },
  { name: "permissions", desc: "RBAC hierárquico: workspace → space → project.", icon: ShieldCheck },
  { name: "spaces / projects / lists", desc: "Estrutura organizacional com espaços privados.", icon: GitBranch },
  { name: "tasks", desc: "CRUD, subtarefas, dependências, recorrência e posição fracionária no Kanban.", icon: Workflow },
  { name: "comments / attachments", desc: "Colaboração com menções e arquivos em storage privado.", icon: Network },
  { name: "notifications", desc: "In-app em tempo real e e-mail via worker.", icon: Radio },
  { name: "reports", desc: "KPIs agregados no banco — nunca em memória.", icon: Zap },
  { name: "privacy", desc: "DSAR, consentimento, RoPA, retenção, incidentes e auditoria.", icon: ShieldCheck },
];

function LayerIcon({ className }: { className?: string }) {
  return <Layers className={className} />;
}

const STACK = [
  { name: "Next.js 15", role: "Frontend", icon: Layers, note: "App Router, RSC, streaming" },
  { name: "NestJS 10", role: "Backend", icon: Braces, note: "Módulos por domínio, guards em cadeia" },
  { name: "PostgreSQL 16 + Prisma", role: "Dados", icon: Database, note: "RLS multi-tenant, migrations" },
  { name: "Redis 7", role: "Cache", icon: Zap, note: "Sessões, presença, rate limit, idempotência" },
  { name: "RabbitMQ 3.13", role: "Mensageria", icon: Network, note: "Topic exchange, DLQ, quorum queues" },
  { name: "Docker", role: "Infra", icon: Server, note: "4 serviços + compose completo" },
  { name: "Azure", role: "Cloud", icon: Cloud, note: "Brazil South, Key Vault, Container Apps" },
];

const ENDPOINTS = [
  ["POST", "/auth/register", "Cria conta + workspace + consentimento"],
  ["POST", "/auth/login", "Autentica com senha + TOTP opcional"],
  ["POST", "/auth/refresh", "Rotaciona refresh token"],
  ["GET", "/tasks", "Lista tarefas do workspace"],
  ["POST", "/tasks", "Cria tarefa (outbox task.created)"],
  ["PATCH", "/tasks/:id", "Atualiza tarefa"],
  ["POST", "/tasks/:id/move", "Move no Kanban"],
  ["GET", "/privacy/requests", "Lista DSARs"],
  ["POST", "/privacy/requests", "Abre DSAR (SLA 15 dias)"],
  ["POST", "/privacy/incidents", "Registra incidente (prazo 3 dias úteis)"],
  ["POST", "/privacy/retention/run", "Executa políticas de retenção"],
  ["GET", "/reports/overview", "KPIs do workspace"],
];

export default function DocsPage() {
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <Link href="/legal/privacidade"><Button variant="ghost" size="sm">Privacidade</Button></Link>
            <Link href="/app"><Button variant="brand" size="sm">Abrir demo</Button></Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <Link href="/" className="mb-5 inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Início
        </Link>

        <Badge variant="muted">Documentação técnica</Badge>
        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.025em]">Como o TaskFlow é construído</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
          Monólito modular com arquitetura orientada a eventos. Este repositório contém o monorepo completo:
          aplicação web, API, worker, pacotes compartilhados, infraestrutura como código e documentação de conformidade.
        </p>

        <section className="mt-8">
          <h2 className="text-[16px] font-semibold">Stack</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {STACK.map((s) => (
              <Card key={s.name} className="flex items-center gap-3 p-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <s.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[12.5px] font-semibold">{s.name}</p>
                    <span className="text-[9.5px] uppercase tracking-wide text-muted-foreground">{s.role}</span>
                  </div>
                  <p className="truncate text-[10.5px] text-muted-foreground">{s.note}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-[16px] font-semibold">Módulos do backend</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Cada módulo tem controller, service, DTOs, repositório escopado por tenant e testes.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border">
            {MODULES.map((m) => (
              <div key={m.name} className="flex items-start gap-3 border-b px-3.5 py-2.5 last:border-0">
                <code className="mt-0.5 shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">{m.name}</code>
                <p className="text-[11.5px] leading-relaxed text-muted-foreground">{m.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-[16px] font-semibold">Endpoints principais</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Prefixo <code className="rounded bg-muted px-1 font-mono text-[10.5px]">/api/v1</code> · OpenAPI em{" "}
            <code className="rounded bg-muted px-1 font-mono text-[10.5px]">/api/docs</code> · rotas organizacionais exigem{" "}
            <code className="rounded bg-muted px-1 font-mono text-[10.5px]">Authorization</code> e{" "}
            <code className="rounded bg-muted px-1 font-mono text-[10.5px]">x-workspace-id</code>.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border">
            {ENDPOINTS.map(([method, path, desc]) => (
              <div key={path} className="flex items-center gap-3 border-b px-3.5 py-2 last:border-0">
                <span
                  className={`w-14 shrink-0 rounded px-1 py-0.5 text-center font-mono text-[9px] font-semibold ${
                    method === "GET"
                      ? "bg-sky-500/12 text-sky-600"
                      : method === "POST"
                        ? "bg-emerald-500/12 text-emerald-600"
                        : "bg-amber-500/12 text-amber-600"
                  }`}
                >
                  {method}
                </span>
                <code className="shrink-0 font-mono text-[11px]">{path}</code>
                <span className="truncate text-[10.5px] text-muted-foreground">{desc}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-[16px] font-semibold">Fluxo event-driven</h2>
          <div className="mt-3 rounded-xl border bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-slate-300">
            <p><span className="text-slate-500"># mesma transação PostgreSQL</span></p>
            <p><span className="text-emerald-400">BEGIN</span></p>
            <p className="pl-3">INSERT INTO <span className="text-sky-400">&quot;Task&quot;</span> (...);</p>
            <p className="pl-3">INSERT INTO <span className="text-sky-400">&quot;ActivityLog&quot;</span> (...);</p>
            <p className="pl-3">INSERT INTO <span className="text-sky-400">&quot;OutboxEvent&quot;</span> (status := <span className="text-amber-400">&apos;PENDING&apos;</span>);</p>
            <p><span className="text-emerald-400">COMMIT</span></p>
            <p className="mt-2"><span className="text-slate-500"># poller do API</span></p>
            <p>SELECT ... FOR UPDATE <span className="text-violet-400">SKIP LOCKED</span> LIMIT 50;</p>
            <p>channel.publish(<span className="text-amber-400">&apos;taskflow.events&apos;</span>, <span className="text-amber-400">&apos;task.created&apos;</span>, payload);</p>
            <p className="mt-2"><span className="text-slate-500"># worker</span></p>
            <p>consume → dedupe (Redis SETNX) → Notification + e-mail → Socket.IO emit</p>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="/legal/privacidade">Política de Privacidade</a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/app/privacy">Módulo LGPD na plataforma</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/login">Autenticação</Link>
          </Button>
        </div>
      </main>

      <footer className="border-t py-6 text-center text-[11px] text-muted-foreground">
        TaskFlow Advanced · documentação viva no repositório (`docs/`)
      </footer>
    </div>
  );
}
