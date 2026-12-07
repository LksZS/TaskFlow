"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Boxes,
  Braces,
  ChevronRight,
  Lock,
  Mail,
  Megaphone,
  MoreHorizontal,
  PenTool,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  ShieldQuestion,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tip } from "@/components/ui/tooltip";
import { cn, relativeTime } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";

const SPACE_ICONS: Record<string, React.ElementType> = { Rocket, Braces, PenTool, Megaphone, ShieldCheck, Boxes };

const ROLE_META: Record<string, { label: string; variant: "default" | "info" | "purple" | "muted" | "warning"; desc: string }> = {
  OWNER: { label: "Owner", variant: "default", desc: "Controle total, incluindo faturamento" },
  ADMIN: { label: "Admin", variant: "purple", desc: "Gerencia membros, espaços e configurações" },
  MANAGER: { label: "Manager", variant: "info", desc: "Cria projetos, listas e atribui tarefas" },
  MEMBER: { label: "Member", variant: "muted", desc: "Cria e edita tarefas nos espaços em que atua" },
  GUEST: { label: "Guest", variant: "warning", desc: "Acesso restrito a projetos compartilhados" },
};

export function SpacesPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Espaços</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            Departamentos da Nexa Digital. Espaços privados só aparecem para membros autorizados.
          </p>
        </div>
        <Button variant="brand" size="sm" className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Novo espaço
        </Button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {db.spaces.map((space, i) => {
          const Icon = SPACE_ICONS[space.icon] ?? Boxes;
          const spaceProjects = db.projectsInSpace(space.id);
          const stats = db.spaceStats(space.id);
          const spaceMembers = db.members.filter((m) => m.spaceIds.includes(space.id) && m.status === "ACTIVE");
          return (
            <motion.div key={space.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="group flex h-full flex-col p-4 transition-all hover:-translate-y-0.5 hover:shadow-card">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: `${space.color}18`, color: space.color }}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div>
                      <p className="flex items-center gap-1.5 text-[14px] font-semibold">
                        {space.name}
                        {space.isPrivate && <Lock className="h-3 w-3 text-muted-foreground" />}
                      </p>
                      <p className="text-[10.5px] text-muted-foreground">{space.memberCount} membros · {spaceProjects.length} projetos</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label="Ações"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Configurações do espaço</DropdownMenuItem>
                      <DropdownMenuItem>Gerenciar membros</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>Arquivar</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">{space.description}</p>

                <div className="mt-3 space-y-1">
                  {spaceProjects.slice(0, 3).map((p) => (
                    <Link key={p.id} href={`/app/projects/${p.id}`} className="flex items-center gap-2 rounded-md px-1 py-1 text-[11.5px] transition-colors hover:bg-accent">
                      <span className="h-1.5 w-1.5 rounded-sm" style={{ background: p.color }} />
                      <span className="truncate">{p.name}</span>
                      <ChevronRight className="ml-auto h-3 w-3 text-muted-foreground/40" />
                    </Link>
                  ))}
                  {spaceProjects.length > 3 && (
                    <Link href={`/app/spaces/${space.id}`} className="block px-1 text-[10.5px] text-muted-foreground hover:text-foreground">
                      + {spaceProjects.length - 3} projetos
                    </Link>
                  )}
                </div>

                <Separator className="my-3" />
                <div className="flex items-center justify-between">
                  <AvatarStack names={spaceMembers.map((m) => m.name)} size={22} max={4} />
                  <div className="flex items-center gap-1.5">
                    <Progress value={stats.progress} className="h-1 w-14" indicatorClassName="bg-brand-500" />
                    <span className="font-mono text-[9.5px] text-muted-foreground">{stats.progress}%</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
        <button className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground transition-colors hover:border-solid hover:bg-accent/40 hover:text-foreground">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-dashed"><Plus className="h-4 w-4" /></span>
          <span className="text-[12px] font-medium">Novo espaço</span>
          <span className="text-[10.5px] text-muted-foreground/70">Visível ou privado</span>
        </button>
      </div>
    </div>
  );
}

export function TeamPage() {
  const { members, updateMemberRole } = useStore();
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");

  const filtered = members.filter(
    (m) => (roleFilter === "all" || m.role === roleFilter) && (!query || `${m.name} ${m.email}`.toLowerCase().includes(query.toLowerCase())),
  );

  const active = members.filter((m) => m.status === "ACTIVE").length;
  const mfaPct = Math.round((members.filter((m) => m.mfaEnabled).length / members.length) * 100);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 lg:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Pessoas</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {members.length} membros · {active} ativos · {db.workspace.seats} seats no plano {db.workspace.plan.toLowerCase()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <ShieldQuestion className="h-3.5 w-3.5" /> Política de acesso
          </Button>
          <Button variant="brand" size="sm" className="gap-1.5">
            <UserPlus className="h-3.5 w-3.5" /> Convidar pessoas
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Membros ativos", value: `${active}`, hint: `de ${db.workspace.seats} seats` },
          { label: "Convites pendentes", value: `${members.filter((m) => m.status === "INVITED").length}`, hint: "expira em 7 dias" },
          { label: "MFA habilitado", value: `${mfaPct}%`, hint: "obrigatório para admins" },
          { label: "Espaços privados", value: `${db.spaces.filter((s) => s.isPrivate).length}`, hint: "acesso por convite" },
        ].map((k) => (
          <Card key={k.label} className="p-3.5">
            <p className="text-[11px] text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-[22px] font-semibold leading-none tabular-nums">{k.value}</p>
            <p className="mt-1 text-[10.5px] text-muted-foreground">{k.hint}</p>
          </Card>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar pessoa ou e-mail…" className="h-8 w-64 pl-8 text-[12px]" />
        </div>
        <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
          {["all", "OWNER", "ADMIN", "MANAGER", "MEMBER", "GUEST"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium transition-all",
                roleFilter === r ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {r === "all" ? "Todos" : ROLE_META[r].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border bg-card">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b bg-surface-2/40 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2">Pessoa</th>
              <th className="px-3 py-2">Papel</th>
              <th className="px-3 py-2">Espaços</th>
              <th className="px-3 py-2">MFA</th>
              <th className="px-3 py-2">Última atividade</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} className="group border-b last:border-0 hover:bg-accent/40">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={m.name} size={30} status={m.status === "ACTIVE" ? "online" : "offline"} />
                    <div>
                      <p className="text-[12.5px] font-medium">{m.name}</p>
                      <p className="text-[10.5px] text-muted-foreground">{m.email} · {m.title}</p>
                    </div>
                    {m.status === "INVITED" && <Badge variant="warning" className="ml-1 text-[9px]">convite pendente</Badge>}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium hover:bg-accent">
                        <Badge variant={ROLE_META[m.role].variant} className="text-[9px]">{ROLE_META[m.role].label}</Badge>
                        <ChevronRight className="h-2.5 w-2.5 rotate-90 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-64">
                      <DropdownMenuLabel>Alterar papel</DropdownMenuLabel>
                      {Object.entries(ROLE_META).map(([k, v]) => (
                        <DropdownMenuItem key={k} onClick={() => updateMemberRole(m.id, k)} className="flex-col items-start gap-0 py-1.5">
                          <span className="flex w-full items-center gap-1.5 text-[12px] font-medium">
                            {v.label}
                            {m.role === k && <Badge variant="success" className="ml-auto text-[8.5px]">atual</Badge>}
                          </span>
                          <span className="text-[10px] text-muted-foreground">{v.desc}</span>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-[11.5px]">Ver permissões detalhadas</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap gap-0.5">
                    {m.spaceIds.slice(0, 3).map((sid) => {
                      const s = db.spaceById(sid);
                      return s ? (
                        <span key={sid} className="rounded px-1 py-px text-[9px] font-medium" style={{ background: `${s.color}16`, color: s.color }}>
                          {s.name}
                        </span>
                      ) : null;
                    })}
                    {m.spaceIds.length > 3 && <span className="text-[9px] text-muted-foreground">+{m.spaceIds.length - 3}</span>}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  {m.mfaEnabled ? (
                    <span className="flex items-center gap-1 text-[10.5px] text-emerald-600"><ShieldCheck className="h-3 w-3" /> ativo</span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10.5px] text-muted-foreground"><ShieldQuestion className="h-3 w-3" /> pendente</span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-[10.5px] text-muted-foreground">{relativeTime(m.lastActiveAt)}</td>
                <td className="px-3 py-2.5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label="Ações"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Mail /> Reenviar convite</DropdownMenuItem>
                      <DropdownMenuItem><UserCog /> Editar perfil</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem destructive>Remover do workspace</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-[11px] text-muted-foreground">
        <Lock className="h-3 w-3" />
        Convites expiram em 7 dias. O acesso é concedido por papel e escopo — princípio do menor privilégio.
      </div>
    </div>
  );
}
