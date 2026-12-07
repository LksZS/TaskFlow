"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Command,
  Check,
  Menu,
  X,
  LayoutDashboard,
  KanbanSquare,
  ListChecks,
  CalendarDays,
  GanttChartSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import * as db from "@/lib/data";

const navLinks = [
  { label: "Produto", href: "#produto" },
  { label: "Hierarquia", href: "#hierarquia" },
  { label: "LGPD", href: "#privacidade" },
  { label: "Arquitetura", href: "#arquitetura" },
  { label: "Planos", href: "#planos" },
];

function Nav() {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b bg-background/80 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" aria-label="TaskFlow — início">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden sm:block">
            <Button variant="ghost" size="sm">
              Entrar
            </Button>
          </Link>
          <Link href="/app">
            <Button variant="brand" size="sm" className="group">
              Abrir demo
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b bg-background md:hidden"
          >
            <div className="space-y-1 px-5 py-4">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                >
                  {l.label}
                </a>
              ))}
              <Link href="/login" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-accent">
                Entrar
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

const VIEWS = [
  { id: "kanban", label: "Kanban", icon: KanbanSquare },
  { id: "list", label: "Lista", icon: ListChecks },
  { id: "calendar", label: "Calendário", icon: CalendarDays },
  { id: "timeline", label: "Timeline", icon: GanttChartSquare },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
] as const;

function MiniCard({ task, index }: { task: (typeof db.tasks)[number]; index: number }) {
  const assignees = task.assigneeIds.map(db.memberById).filter(Boolean);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className="group rounded-lg border bg-card p-3 shadow-[0_1px_2px_rgba(15,23,42,.04)] transition-all hover:-translate-y-0.5 hover:shadow-card"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-medium text-muted-foreground">{task.key}</span>
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: task.priority === "urgent" ? "#f43f5e" : task.priority === "high" ? "#fb923c" : "#cbd5e1" }}
        />
      </div>
      <p className="line-clamp-2 text-[12.5px] font-medium leading-snug">{task.title}</p>
      <div className="mt-2.5 flex items-center justify-between">
        <div className="flex gap-1">
          {task.labelIds.slice(0, 1).map((id) => {
            const l = db.labelById(id);
            return l ? (
              <span key={id} className="rounded px-1.5 py-0.5 text-[9px] font-medium" style={{ background: `${l.color}18`, color: l.color }}>
                {l.name}
              </span>
            ) : null;
          })}
        </div>
        <AvatarStack names={assignees.map((a) => a!.name)} size={18} max={2} />
      </div>
    </motion.div>
  );
}

function ProductPreview() {
  const [view, setView] = React.useState<(typeof VIEWS)[number]["id"]>("kanban");
  const boardTasks = db.tasksInProject("prj_atlas");
  const columns = ["todo", "in_progress", "review", "done"] as const;

  return (
    <div className="relative mx-auto w-full max-w-6xl">
      <div className="absolute -inset-x-8 -top-8 bottom-0 -z-10 rounded-[32px] bg-gradient-to-b from-brand-500/10 via-transparent to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_40px_120px_-40px_rgba(15,23,42,.45),0_0_0_1px_rgba(15,23,42,.04)]">
        {/* window chrome */}
        <div className="flex items-center gap-3 border-b bg-surface-2/60 px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="mx-auto flex items-center gap-1.5 rounded-md border bg-background/70 px-3 py-1 text-[10.5px] text-muted-foreground">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            app.taskflow.com.br/nexa-digital/atlas
          </div>
          <Badge variant="success" className="hidden gap-1 sm:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            ao vivo
          </Badge>
        </div>

        {/* toolbar */}
        <div className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-md" style={{ background: "#3b66f614" }}>
              <span className="text-[11px] font-bold text-brand-600">A</span>
            </div>
            <div>
              <p className="text-[12.5px] font-semibold leading-none">Atlas — Novo Portal do Cliente</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Produto · Sprint 24 · 7 tarefas</p>
            </div>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-muted p-0.5 no-scrollbar">
            {VIEWS.map((v) => {
              const Icon = v.icon;
              const active = view === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setView(v.id)}
                  className={cn(
                    "relative flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="view-pill"
                      className="absolute inset-0 rounded-md bg-card shadow-sm"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon className="relative h-3 w-3" />
                  <span className="relative">{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* body */}
        <div className="min-h-[380px] bg-surface-1 p-4">
          <AnimatePresence mode="wait">
            {view === "kanban" && (
              <motion.div
                key="kanban"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                {columns.map((col) => {
                  const items = boardTasks.filter((t) => t.status === col);
                  return (
                    <div key={col} className="space-y-2">
                      <div className="flex items-center justify-between px-0.5">
                        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              background:
                                col === "todo" ? "#818cf8" : col === "in_progress" ? "#38bdf8" : col === "review" ? "#c084fc" : "#34d399",
                            }}
                          />
                          {db.STATUS_LABEL[col]}
                        </span>
                        <span className="font-mono text-[9px] text-muted-foreground">{items.length}</span>
                      </div>
                      <div className="space-y-2">
                        {items.slice(0, 2).map((t, i) => (
                          <MiniCard key={t.id} task={t} index={i} />
                        ))}
                        {items.length === 0 && (
                          <div className="rounded-lg border border-dashed p-3 text-center text-[10px] text-muted-foreground/60">
                            Solte aqui
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {view === "list" && (
              <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-hidden rounded-lg border bg-card">
                <div className="grid grid-cols-[1fr_90px_70px] gap-2 border-b bg-surface-2/50 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:grid-cols-[1fr_110px_80px_100px]">
                  <span>Tarefa</span>
                  <span>Status</span>
                  <span className="hidden sm:block">Prioridade</span>
                  <span>Responsáveis</span>
                </div>
                {boardTasks.slice(0, 6).map((t) => (
                  <div key={t.id} className="grid grid-cols-[1fr_90px_70px] items-center gap-2 border-b px-3 py-2 text-[11.5px] last:border-0 sm:grid-cols-[1fr_110px_80px_100px]">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono text-[9.5px] text-muted-foreground">{t.key}</span>
                      <span className="truncate font-medium">{t.title}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{db.STATUS_LABEL[t.status]}</span>
                    <span className="hidden items-center gap-1 sm:flex">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.priority === "urgent" ? "#f43f5e" : t.priority === "high" ? "#fb923c" : "#cbd5e1" }} />
                      <span className="text-[10px] capitalize text-muted-foreground">{t.priority}</span>
                    </span>
                    <AvatarStack names={t.assigneeIds.map((id) => db.memberById(id)?.name ?? "")} size={18} max={2} />
                  </div>
                ))}
              </motion.div>
            )}

            {view === "calendar" && (
              <motion.div key="calendar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[9px] font-semibold uppercase text-muted-foreground">
                  {["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 28 }).map((_, i) => {
                    const dayTasks = boardTasks.filter((_, idx) => idx % 11 === i % 11).slice(0, 2);
                    return (
                      <div key={i} className={cn("min-h-16 rounded-md border bg-card p-1.5", i === 11 && "ring-1 ring-brand-500/40")}>
                        <span className={cn("text-[9.5px] font-medium", i === 11 ? "text-brand-600" : "text-muted-foreground")}>{i + 1}</span>
                        <div className="mt-1 space-y-0.5">
                          {dayTasks.map((t) => (
                            <div key={t.id} className="truncate rounded bg-brand-500/10 px-1 py-0.5 text-[8px] font-medium text-brand-700 dark:text-brand-300">
                              {t.key}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {view === "timeline" && (
              <motion.div key="timeline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-1.5">
                <div className="mb-2 grid grid-cols-6 text-[9px] font-medium text-muted-foreground">
                  {["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"].map((w) => (
                    <span key={w} className="border-l pl-1.5">{w}</span>
                  ))}
                </div>
                {boardTasks.slice(0, 6).map((t, i) => (
                  <div key={t.id} className="flex items-center gap-2">
                    <span className="w-40 shrink-0 truncate text-[10.5px] font-medium">{t.title}</span>
                    <div className="relative h-5 flex-1 rounded bg-surface-2">
                      <div
                        className="absolute inset-y-0.5 rounded"
                        style={{
                          left: `${(i % 4) * 18 + 4}%`,
                          width: `${22 + (i % 3) * 12}%`,
                          background: `linear-gradient(90deg, ${db.spaceById(db.projectById(t.projectId)?.spaceId ?? "")?.color ?? "#3b66f6"}cc, ${db.spaceById(db.projectById(t.projectId)?.spaceId ?? "")?.color ?? "#3b66f6"}88)`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {view === "dashboard" && (
              <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Concluídas", value: "67", delta: "+9%", tone: "text-emerald-500" },
                  { label: "Em andamento", value: "12", delta: "+2", tone: "text-sky-500" },
                  { label: "Atrasadas", value: "3", delta: "-1", tone: "text-rose-500" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-lg border bg-card p-3">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{kpi.label}</p>
                    <div className="mt-1 flex items-end justify-between">
                      <span className="text-xl font-semibold tabular-nums">{kpi.value}</span>
                      <span className={cn("text-[10px] font-medium", kpi.tone)}>{kpi.delta}</span>
                    </div>
                  </div>
                ))}
                <div className="rounded-lg border bg-card p-3 sm:col-span-2">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Velocidade (8 semanas)</p>
                  <div className="flex h-24 items-end gap-1.5">
                    {db.weeklyVelocity.map((w) => (
                      <div key={w.week} className="flex flex-1 flex-col items-center gap-0.5">
                        <div className="flex w-full items-end gap-0.5">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${w.completed * 1.2}px` }}
                            transition={{ delay: 0.1, duration: 0.5 }}
                            className="flex-1 rounded-sm bg-brand-500/80"
                          />
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${w.created * 0.9}px` }}
                            transition={{ delay: 0.15, duration: 0.5 }}
                            className="flex-1 rounded-sm bg-muted-foreground/25"
                          />
                        </div>
                        <span className="text-[7.5px] text-muted-foreground">{w.week}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Atividade</p>
                  <div className="space-y-2">
                    {db.activity.slice(0, 3).map((a) => {
                      const actor = db.memberById(a.actorId);
                      return (
                        <div key={a.id} className="flex items-start gap-2">
                          <Avatar name={actor?.name ?? "?"} size={18} />
                          <p className="text-[9.5px] leading-tight text-muted-foreground">
                            <span className="font-medium text-foreground">{actor?.name.split(" ")[0]}</span> {a.action}{" "}
                            <span className="font-medium text-foreground">{a.target.split(" — ")[0]}</span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* floating chips */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8 }}
        className="absolute -left-4 top-32 hidden rounded-xl border bg-card p-2.5 shadow-float lg:block"
      >
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/12 text-emerald-600">
            <ShieldCheck className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[10.5px] font-semibold">DSAR respondido</p>
            <p className="text-[9px] text-muted-foreground">em 4 dias · dentro do SLA</p>
          </div>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
        className="absolute -right-6 bottom-16 hidden rounded-xl border bg-card p-2.5 shadow-float lg:block"
      >
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/12 text-brand-600">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[10.5px] font-semibold">Outbox → RabbitMQ</p>
            <p className="text-[9px] text-muted-foreground">4.2k eventos/s · lag 12ms</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36">
      <div className="landing-aurora pointer-events-none absolute inset-0 -z-10" />
      <div className="app-grid-bg pointer-events-none absolute inset-0 -z-10 h-[560px]" />
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border bg-card/70 py-1 pl-1 pr-3 text-[12px] shadow-sm backdrop-blur"
          >
            <Badge className="rounded-full bg-brand-500/12 px-2 py-0.5 text-brand-600 dark:text-brand-300">NOVO</Badge>
            <span className="text-muted-foreground">Módulo de Privacidade & Compliance LGPD</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-6 text-balance text-[42px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl"
          >
            Trabalhe melhor.
            <br />
            <span className="text-gradient">Construa junto.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mx-auto mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base"
          >
            Uma plataforma centralizada para projetos, equipes, tarefas e colaboração empresarial —
            com privacidade e governança de dados desde a concepção.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link href="/app" className="w-full sm:w-auto">
              <Button size="lg" variant="brand" className="group w-full sm:w-auto">
                Explorar a demonstração
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full gap-2 sm:w-auto">
                <Command className="h-3.5 w-3.5" />
                Entrar com SSO
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-muted-foreground"
          >
            {["Sem cartão de crédito", "Dados hospedados no Brasil", "SSO e MFA incluídos"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <Check className="h-3 w-3 text-emerald-500" />
                {t}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-14"
        >
          <ProductPreview />
        </motion.div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = [
    "Nexa Digital",
    "Grupo Lumen",
    "Vetor Labs",
    "Atlântico Health",
    "Casa Ferro",
    "Onda Financeira",
    "Ipê Educação",
  ];
  return (
    <section className="border-y bg-surface-1/50 py-8">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="mb-5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Times de produto que confiam no TaskFlow
        </p>
        <div className="relative overflow-hidden mask-fade-r">
          <div className="flex w-max animate-marquee items-center gap-12 px-6">
            {[...items, ...items].map((name, i) => (
              <span key={`${name}-${i}`} className="flex items-center gap-2 whitespace-nowrap text-[15px] font-semibold tracking-tight text-muted-foreground/70">
                <span className="grid h-6 w-6 place-items-center rounded-md border bg-card text-[10px] font-bold">{name[0]}</span>
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export { Nav, Hero, TrustBar };
export default function LandingPreview({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
