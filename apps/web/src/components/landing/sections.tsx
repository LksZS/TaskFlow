"use client";

import Link from "next/link";
import LinkNext from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Bot,
  Boxes,
  Braces,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  Cloud,
  Command,
  Database,
  Eye,
  FileCheck2,
  Fingerprint,
  FolderKanban,
  Gauge,
  Gavel,
  GitBranch,
  GanttChartSquare,
  KanbanSquare,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MessageSquare,
  Minus,
  Network,
  Palette,
  Plug,
  Radio,
  Repeat,
  ScrollText,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  UserCheck,
  UserCog,
  Wifi,
  Workflow,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { TrustBar } from "./hero";
import * as db from "@/lib/data";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
};

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-left")}>
      <motion.p {...fadeUp} className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600 dark:text-brand-400">
        {eyebrow}
      </motion.p>
      <motion.h2 {...fadeUp} className="mt-3 text-balance text-3xl font-semibold tracking-[-0.025em] sm:text-[38px] sm:leading-[1.1]">
        {title}
      </motion.h2>
      {description && (
        <motion.p {...fadeUp} className={cn("mt-4 text-[15px] leading-relaxed text-muted-foreground", align === "center" && "mx-auto")}>
          {description}
        </motion.p>
      )}
    </div>
  );
}

const FEATURES = [
  {
    icon: Layers,
    title: "Hierarquia real, não pastas soltas",
    body: "Workspace → Space → Folder → List → Task. Cada departamento tem seu próprio espaço sem misturar informações.",
    tint: "text-brand-500 bg-brand-500/10",
  },
  {
    icon: KanbanSquare,
    title: "Cinco visualizações do mesmo dado",
    body: "Kanban, lista, calendário, timeline e dashboard. Filtros e agrupamentos são compartilhados e salvos.",
    tint: "text-sky-500 bg-sky-500/10",
  },
  {
    icon: Radio,
    title: "Tempo real de verdade",
    body: "Presença, cursores e atualizações via Socket.IO com Redis adapter. Sem F5, sem conflito.",
    tint: "text-emerald-500 bg-emerald-500/10",
  },
  {
    icon: GitBranch,
    title: "Dependências e caminho crítico",
    body: "Bloqueios entre tarefas, subtarefas aninhadas e detecção automática do que está travando a entrega.",
    tint: "text-violet-500 bg-violet-500/10",
  },
  {
    icon: Repeat,
    title: "Recorrência e automações",
    body: "Regras por evento: mover para revisão ao abrir PR, escalar prioridade urgente, fechar subtarefas.",
    tint: "text-amber-500 bg-amber-500/10",
  },
  {
    icon: ScrollText,
    title: "Auditoria imutável",
    body: "Quem fez, o que, quando, de qual IP e com qual resultado. Exportável para auditoria externa.",
    tint: "text-rose-500 bg-rose-500/10",
  },
];

function Features() {
  return (
    <section id="produto" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Produto"
          title={
            <>
              Tudo o que o time precisa.
              <br />
              <span className="text-muted-foreground">Nada que atrapalhe.</span>
            </>
          }
          description="Um sistema operacional de trabalho: organiza a estrutura, conecta as pessoas e mantém a conformidade em dia."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.05 }}>
              <Card className="group h-full p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float">
                <span className={cn("mb-4 grid h-9 w-9 place-items-center rounded-lg", f.tint)}>
                  <f.icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="text-[15px] font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{f.body}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Hierarchy() {
  const nodes = [
    { label: "Workspace", value: "Nexa Digital", icon: Building2, count: "organização", color: "#3b66f6" },
    { label: "Spaces", value: "5 departamentos", icon: Boxes, count: "áreas", color: "#22c58a" },
    { label: "Projects", value: "7 projetos", icon: FolderKanban, count: "iniciativas", color: "#c084fc" },
    { label: "Lists", value: "6 listas", icon: Layers, count: "conjuntos", color: "#fb923c" },
    { label: "Tasks", value: "27 tarefas", icon: CircleCheck, count: "unidades", color: "#38bdf8" },
  ];
  return (
    <section id="hierarquia" className="border-y bg-surface-1/60 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Estrutura organizacional"
              title="Uma hierarquia que acompanha a sua empresa"
              description="Cada nível tem isolamento, permissões e relatórios próprios. O que acontece em um workspace nunca vaza para outro — e isso é garantido no backend, não na interface."
            />
            <div className="mt-8 space-y-3">
              {[
                ["Isolamento por tenant", "workspaceId obrigatório em todas as queries e políticas de RLS no PostgreSQL."],
                ["Permissões em cascata", "RBAC avaliado no escopo: workspace → space → project."],
                ["Espaços privados", "Departamentos sensíveis ficam invisíveis para quem não é membro."],
              ].map(([t, d], i) => (
                <motion.div key={t} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="flex gap-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/12 text-emerald-600">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-medium">{t}</p>
                    <p className="text-[13px] text-muted-foreground">{d}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div {...fadeUp} className="relative">
            <div className="space-y-2.5">
              {nodes.map((n, i) => (
                <motion.div
                  key={n.label}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className="relative"
                  style={{ marginLeft: `${i * 18}px` }}
                >
                  {i > 0 && (
                    <span
                      className="absolute -top-2.5 h-2.5 w-px"
                      style={{ left: `${-10}px`, background: `${n.color}55` }}
                    />
                  )}
                  <div className="flex items-center gap-3 rounded-xl border bg-card p-3.5 shadow-card transition-all hover:border-foreground/20">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${n.color}18`, color: n.color }}>
                      <n.icon className="h-[17px] w-[17px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{n.label}</span>
                        <span className="text-[9.5px] uppercase tracking-wide text-muted-foreground/60">{n.count}</span>
                      </div>
                      <p className="truncate text-[13.5px] font-medium">{n.value}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/40" />
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="absolute -right-2 -top-2 rounded-full border bg-card px-2.5 py-1 text-[10px] font-medium shadow-sm">
              multi-tenant ✓
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const PRIVACY_PILLARS = [
  { icon: UserCheck, title: "Central do titular", body: "Acesso, exportação, correção, exclusão, anonimização e revogação de consentimento — com protocolo e SLA." },
  { icon: FileCheck2, title: "Inventário de tratamento", body: "RoPA completo: finalidade, base legal, categorias, destinatários e transferência internacional." },
  { icon: Timer, title: "Retenção automatizada", body: "Políticas por categoria com exclusão, anonimização ou arquivamento executadas pelo worker." },
  { icon: Gavel, title: "Gestão de incidentes", body: "Protocolo, gravidade, contenção, linha do tempo e prazo de 3 dias úteis para ANPD e titulares." },
  { icon: Fingerprint, title: "Consentimentos versionados", body: "Evidência de cada concessão e revogação com IP, user-agent e versão da política." },
  { icon: Eye, title: "Auditoria e prestação de contas", body: "Log imutável de acessos e alterações, exportável para auditoria e due diligence." },
];

function Privacy() {
  return (
    <section id="privacidade" className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-emerald-500/[.05] to-transparent" />
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Privacidade & LGPD"
          title={
            <>
              Conformidade não é um anexo.
              <br />
              É <span className="text-emerald-600 dark:text-emerald-400">parte da arquitetura</span>.
            </>
          }
          description="Os 10 princípios do art. 6º da LGPD aplicados como requisitos de engenharia: minimização de dados, segurança desde a concepção e prestação de contas demonstrável."
        />

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRIVACY_PILLARS.map((p, i) => (
            <motion.div
              key={p.title}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.04 }}
              className="group relative overflow-hidden rounded-xl border bg-card p-5 transition-all hover:border-emerald-500/30"
            >
              <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-emerald-500/[.06] blur-xl transition-transform group-hover:scale-150" />
              <p.icon className="h-[18px] w-[18px] text-emerald-600 dark:text-emerald-400" />
              <h3 className="mt-3 text-[14px] font-semibold">{p.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{p.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.div {...fadeUp} className="mt-6 overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-slate-100 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-400">Resolução CD/ANPD nº 15/2024</p>
                <p className="mt-1.5 max-w-xl text-pretty text-[15px] font-medium leading-snug">
                  Comunicação de incidentes confirmados em até <span className="text-white">3 dias úteis</span> à ANPD e aos titulares afetados.
                </p>
                <p className="mt-1 text-[13px] text-slate-400">
                  O TaskFlow calcula o prazo automaticamente no registro do incidente e alerta o DPO antes do vencimento.
                </p>
              </div>
            </div>
            <Link href="/app/privacy/incidents">
              <Button variant="outline" className="w-full border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white sm:w-auto">
                Ver módulo de incidentes
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </motion.div>

        <div className="mt-6 grid gap-3 md:grid-cols-10">
          {[
            { label: "Finalidade", k: "específica" },
            { label: "Adequação", k: "compatível" },
            { label: "Necessidade", k: "mínimo" },
            { label: "Livre acesso", k: "gratuito" },
            { label: "Qualidade", k: "exato" },
            { label: "Transparência", k: "claro" },
            { label: "Segurança", k: "técnica" },
            { label: "Prevenção", k: "proativo" },
            { label: "Não discriminação", k: "justo" },
            { label: "Prestação de contas", k: "auditável" },
          ].map((p, i) => (
            <motion.div
              key={p.label}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.03 }}
              className="rounded-lg border bg-card px-2.5 py-3 text-center md:col-span-2"
            >
              <p className="text-[11px] font-semibold leading-tight">{p.label}</p>
              <p className="mt-0.5 text-[9.5px] uppercase tracking-wide text-muted-foreground">{p.k}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STACK = [
  { name: "Next.js", icon: Layers, role: "Frontend", desc: "App Router, RSC, streaming", color: "#000" },
  { name: "NestJS", icon: Braces, role: "Backend", desc: "Módulos por domínio, DDD", color: "#e0234e" },
  { name: "PostgreSQL", icon: Database, role: "Dados", desc: "RLS + Prisma ORM", color: "#336791" },
  { name: "Redis", icon: Zap, role: "Cache", desc: "Sessões, presença, rate limit", color: "#dc382d" },
  { name: "RabbitMQ", icon: Network, role: "Mensageria", desc: "Eventos + DLQ", color: "#ff6600" },
  { name: "Docker", icon: Boxes, role: "Infra", desc: "Ambientes reproduzíveis", color: "#2496ed" },
  { name: "Azure", icon: Cloud, role: "Cloud", desc: "Brazil South + Key Vault", color: "#0078d4" },
  { name: "Socket.IO", icon: Wifi, role: "Realtime", desc: "Presença e colaboração", color: "#010101" },
];

function Architecture() {
  return (
    <section id="arquitetura" className="border-y bg-surface-1/60 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Arquitetura"
          title="Monólito modular + event-driven"
          description="Organização de domínios desde o início, sem a complexidade operacional de dezenas de microsserviços. Workers independentes consomem eventos com garantia de entrega."
        />

        <motion.div {...fadeUp} className="mt-14 overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="grid divide-y md:grid-cols-4 md:divide-x md:divide-y-0">
            {[
              {
                title: "Edge & Frontend",
                icon: Layers,
                items: ["Next.js App Router", "RSC + streaming", "dnd-kit · Recharts", "Socket.IO client"],
              },
              {
                title: "API — NestJS",
                icon: Server,
                items: ["Auth · Workspace · Tasks", "Guards RBAC por escopo", "Zod + class-validator", "Swagger / OpenAPI"],
              },
              {
                title: "Dados & Cache",
                icon: Database,
                items: ["PostgreSQL + Prisma", "RLS multi-tenant", "Redis (presença, cache)", "Transactional Outbox"],
              },
              {
                title: "Eventos & Workers",
                icon: Workflow,
                items: ["RabbitMQ + DLQ", "Notificações / e-mails", "Retenção & anonimização", "Relatórios assíncronos"],
              },
            ].map((col, i) => (
              <div key={col.title} className="p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary">
                    <col.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{col.title}</span>
                </div>
                <ul className="space-y-1.5">
                  {col.items.map((it) => (
                    <li key={it} className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                      <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                      {it}
                    </li>
                  ))}
                </ul>
                {i < 3 && <ChevronRight className="mt-4 hidden h-4 w-4 text-muted-foreground/30 md:block" />}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t bg-surface-2/40 px-5 py-3 text-[11.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              <Sparkles className="h-3 w-3 text-amber-500" /> Fluxo de um evento
            </span>
            {["UI cria tarefa", "API valida permissões", "Transação + Outbox", "Worker publica no RabbitMQ", "Socket.IO atualiza a UI"].map((step, i) => (
              <span key={step} className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-muted-foreground/60">{String(i + 1).padStart(2, "0")}</span>
                {step}
                {i < 4 && <ChevronRight className="h-3 w-3 opacity-40" />}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STACK.map((s, i) => (
            <motion.div
              key={s.name}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.04 }}
              className="group flex items-center gap-3 rounded-xl border bg-card p-3.5 transition-colors hover:border-foreground/20"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg border bg-surface-1" style={{ color: s.color }}>
                <s.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold leading-none">{s.name}</p>
                <p className="mt-1 truncate text-[10.5px] text-muted-foreground">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Security() {
  const controls = [
    { icon: Lock, label: "Senhas", value: "Argon2id" },
    { icon: KeyRound, label: "Autenticação", value: "JWT + refresh rotativo" },
    { icon: Fingerprint, label: "MFA", value: "TOTP + WebAuthn" },
    { icon: Network, label: "Transporte", value: "TLS 1.3" },
    { icon: Database, label: "Repouso", value: "AES-256" },
    { icon: Gauge, label: "Abuso", value: "Rate limit por tenant" },
    { icon: ShieldCheck, label: "Isolamento", value: "RBAC + RLS" },
    { icon: ScrollText, label: "Auditoria", value: "Log imutável" },
  ];
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <motion.div {...fadeUp} className="order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-2.5">
              {controls.map((c) => (
                <div key={c.label} className="rounded-xl border bg-card p-3.5">
                  <c.icon className="h-4 w-4 text-muted-foreground" />
                  <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</p>
                  <p className="text-[13px] font-medium">{c.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              eyebrow="Segurança"
              title="Segurança desde a concepção, não como camada final"
              description="Controles técnicos e administrativos alinhados ao art. 46 da LGPD — com menor privilégio, segregação de dados e proteção contra injeção, XSS e CSRF."
            />
            <div className="mt-6 space-y-2.5">
              {[
                "Validação de permissões em toda operação, no backend.",
                "Segredos no Azure Key Vault, nunca em variáveis de ambiente do app.",
                "Backups automatizados com testes de restauração trimestrais.",
                "Dados pessoais mascarados em logs de produção.",
              ].map((t) => (
                <div key={t} className="flex items-start gap-2.5 text-[13.5px] text-muted-foreground">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={3} />
                  {t}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const PLANS = [
  {
    name: "Free",
    price: "R$ 0",
    period: "para sempre",
    description: "Para times pequenos validarem o fluxo.",
    features: ["Até 5 seats", "2 GB de anexos", "Kanban, lista e calendário", "Central de privacidade básica"],
    cta: "Começar grátis",
    highlight: false,
  },
  {
    name: "Team",
    price: "R$ 39",
    period: "por usuário/mês",
    description: "Para departamentos que precisam de escala.",
    features: ["Até 25 seats", "100 GB de anexos", "Timeline, automações e campos", "RBAC por espaço", "SSO Google / Microsoft"],
    cta: "Testar 14 dias",
    highlight: false,
  },
  {
    name: "Business",
    price: "R$ 79",
    period: "por usuário/mês",
    description: "Para empresas com governança e auditoria.",
    features: ["Seats ilimitados", "1 TB de anexos", "SSO SAML + SCIM", "Módulo LGPD completo", "Auditoria exportável e DPO dedicado"],
    cta: "Falar com vendas",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Sob consulta",
    period: "contrato anual",
    description: "Para operações reguladas e multi-tenant.",
    features: ["Residência de dados no Brasil", "Key Vault dedicado", "SLA 99,95% contratual", "RIPD e suporte a auditorias", "Onboarding assistido"],
    cta: "Falar com especialista",
    highlight: false,
  },
];

function Pricing() {
  return (
    <section id="planos" className="border-t bg-surface-1/60 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Planos"
          title="Preço transparente, sem surpresa na renovação"
          description="Todos os planos incluem multi-workspace, real-time, auditoria de acesso e criptografia em repouso."
        />
        <div className="mt-14 grid gap-3 lg:grid-cols-4">
          {PLANS.map((plan, i) => (
            <motion.div key={plan.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.05 }}>
              <div
                className={cn(
                  "relative flex h-full flex-col rounded-xl border bg-card p-5",
                  plan.highlight && "border-brand-500/40 shadow-[0_0_0_1px_rgba(59,102,246,.25),0_24px_60px_-30px_rgba(59,102,246,.5)]",
                )}
              >
                {plan.highlight && (
                  <Badge className="absolute -top-2.5 left-5 rounded-full bg-brand-500 px-2 py-0.5 text-white shadow-sm">Mais escolhido</Badge>
                )}
                <p className="text-[13px] font-semibold">{plan.name}</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-semibold tracking-tight">{plan.price}</span>
                  <span className="text-[11px] text-muted-foreground">{plan.period}</span>
                </div>
                <p className="mt-2 text-[12.5px] text-muted-foreground">{plan.description}</p>
                <div className="my-4 h-px bg-border" />
                <ul className="flex-1 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[12.5px]">
                      <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" strokeWidth={3} />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href={plan.name === "Enterprise" ? "#contato" : "/app"} className="mt-5">
                  <Button variant={plan.highlight ? "brand" : "outline"} className="w-full">
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 text-center text-[12px] text-muted-foreground">
          Valores em BRL, cobrados anualmente. Impostos não inclusos.{" "}
          <Link href="/legal/privacidade" className="underline underline-offset-2 hover:text-foreground">
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section id="contato" className="relative overflow-hidden py-20 sm:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-brand-500/[.04] to-transparent" />
      <div className="mx-auto max-w-3xl px-5 text-center">
        <motion.div {...fadeUp}>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-[11.5px] text-muted-foreground shadow-sm">
            <Sparkles className="h-3 w-3 text-amber-500" />
            Demonstração interativa disponível
          </span>
          <h2 className="mt-5 text-balance text-3xl font-semibold tracking-[-0.025em] sm:text-[40px] sm:leading-[1.08]">
            Comece pelo demo. <span className="text-muted-foreground">Decida depois.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[15px] text-muted-foreground">
            Explore o workspace da Nexa Digital com dados realistas: kanban, automações, central de privacidade e
            painel de incidentes.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/app">
              <Button size="lg" variant="brand" className="group w-full sm:w-auto">
                Abrir o workspace demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <Link href="/legal/privacidade">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Gavel className="h-3.5 w-3.5" />
                Política de Privacidade
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  const cols = [
    {
      title: "Produto",
      links: [
        ["Visão geral", "#produto"],
        ["Hierarquia", "#hierarquia"],
        ["Automações", "/app/automations"],
        ["Planos", "#planos"],
      ],
    },
    {
      title: "Privacidade",
      links: [
        ["Política de Privacidade", "/legal/privacidade"],
        ["Termos de Uso", "/legal/termos"],
        ["Central do titular", "/app/privacy"],
        ["Incidentes", "/app/privacy/incidents"],
      ],
    },
    {
      title: "Plataforma",
      links: [
        ["Arquitetura", "#arquitetura"],
        ["Documentação", "/docs"],
        ["Status", "/app"],
        ["Changelog", "/docs"],
      ],
    },
    {
      title: "Empresa",
      links: [
        ["Sobre", "#produto"],
        ["Contato", "#contato"],
        ["Segurança", "#privacidade"],
        ["DPO", "mailto:dpo@taskflow.com.br"],
      ],
    },
  ];
  return (
    <footer className="border-t bg-surface-1/60">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-muted-foreground">
              Plataforma centralizada de projetos, tarefas e colaboração empresarial — com privacidade em primeiro lugar.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Operacional
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2 py-1">
                <CountryBR /> Dados no Brasil
              </span>
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{c.title}</p>
              <ul className="mt-3 space-y-2">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-[12.5px] text-muted-foreground transition-colors hover:text-foreground">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 text-[11.5px] text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} TaskFlow Tecnologia LTDA · CNPJ 00.000.000/0001-00</p>
          <p className="flex items-center gap-1.5">
            Feito no Brasil <span aria-hidden>🇧🇷</span> · Conforme LGPD (Lei 13.709/2018)
          </p>
        </div>
      </div>
    </footer>
  );
}

function CountryBR() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
      <rect width="24" height="24" rx="2" fill="#009c3b" />
      <path d="M12 3.5 21 12l-9 8.5L3 12z" fill="#ffdf00" />
      <circle cx="12" cy="12" r="4.2" fill="#002776" />
    </svg>
  );
}

export function LandingSections() {
  return (
    <>
      <TrustBar />
      <Features />
      <Hierarchy />
      <Privacy />
      <Architecture />
      <Security />
      <Pricing />
      <FinalCTA />
      <Footer />
    </>
  );
}

export { Footer as LandingFooter, Pricing };
