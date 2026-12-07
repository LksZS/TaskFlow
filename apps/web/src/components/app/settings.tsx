"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Globe2,
  KeyRound,
  Laptop,
  Lock,
  Mail,
  Monitor,
  Palette,
  RefreshCw,
  RotateCcw,
  Settings2,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea, Field } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";

const ACCENTS = [
  { name: "Azul TaskFlow", color: "#3b66f6" },
  { name: "Esmeralda", color: "#22c58a" },
  { name: "Violeta", color: "#8b5cf6" },
  { name: "Âmbar", color: "#f59e0b" },
  { name: "Rosa", color: "#ec4899" },
  { name: "Ciano", color: "#06b6d4" },
];

const TABS = ["profile", "workspace", "appearance", "security", "billing"] as const;
type SettingsTab = (typeof TABS)[number];

export function SettingsPage({ initialTab = "profile" }: { initialTab?: SettingsTab }) {
  const { theme, setTheme, accent, setAccent, reduceMotion, setReduceMotion, resetDemo } = useStore();
  const [tab, setTab] = React.useState<SettingsTab>(initialTab);

  // Mantém a URL sincronizada para permitir link direto a uma aba.
  const selectTab = (value: string) => {
    const next = (TABS as readonly string[]).includes(value) ? (value as SettingsTab) : "profile";
    setTab(next);
    const href = next === "profile" ? "/app/settings" : `/app/settings/${next}`;
    if (typeof window !== "undefined") window.history.replaceState(null, "", href);
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-5 lg:px-7">
      <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Configurações</h1>
      <p className="mt-0.5 text-[12.5px] text-muted-foreground">Preferências da conta, workspace e segurança.</p>

      <Tabs value={tab} onValueChange={selectTab} className="mt-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="profile"><User className="h-3.5 w-3.5" /> Perfil</TabsTrigger>
          <TabsTrigger value="workspace"><Building2 className="h-3.5 w-3.5" /> Workspace</TabsTrigger>
          <TabsTrigger value="appearance"><Palette className="h-3.5 w-3.5" /> Aparência</TabsTrigger>
          <TabsTrigger value="security"><Shield className="h-3.5 w-3.5" /> Segurança</TabsTrigger>
          <TabsTrigger value="billing"><CreditCard className="h-3.5 w-3.5" /> Plano</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Avatar name={db.currentUser.name} size={52} />
              <div className="flex-1">
                <p className="text-[14px] font-semibold">{db.currentUser.name}</p>
                <p className="text-[11.5px] text-muted-foreground">{db.currentUser.email} · {db.currentUser.title}</p>
                <div className="mt-1 flex gap-1.5">
                  <Badge variant="default" className="text-[9px]">Owner</Badge>
                  <Badge variant="success" className="text-[9px]">e-mail verificado</Badge>
                </div>
              </div>
              <Button variant="outline" size="sm">Alterar foto</Button>
            </div>
            <Separator className="my-4" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome completo"><Input defaultValue={db.currentUser.name} /></Field>
              <Field label="E-mail"><Input defaultValue={db.currentUser.email} type="email" /></Field>
              <Field label="Cargo"><Input defaultValue={db.currentUser.title} /></Field>
              <Field label="Fuso horário">
                <Input defaultValue="America/Sao_Paulo (UTC-3)" />
              </Field>
              <Field label="Idioma"><Input defaultValue="Português (Brasil)" /></Field>
              <Field label="Formato de data"><Input defaultValue="DD/MM/AAAA" /></Field>
            </div>
            <Field label="Bio" className="mt-3"><Textarea placeholder="Conte um pouco sobre você…" className="min-h-16" /></Field>
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="ghost" size="sm">Cancelar</Button>
              <Button variant="brand" size="sm">Salvar alterações</Button>
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Privacidade do perfil</h3>
            <div className="mt-3 space-y-2.5">
              {[
                { label: "Mostrar meu status de presença", desc: "Outros membros veem se você está online", on: true },
                { label: "Permitir menções diretas", desc: "Você recebe notificação mesmo em espaços que não segue", on: true },
                { label: "Aparecer como observador em tarefas atribuídas", desc: "Você recebe updates de tarefas atribuídas a você", on: true },
              ].map((p) => (
                <div key={p.label} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-medium">{p.label}</p>
                    <p className="text-[10.5px] text-muted-foreground">{p.desc}</p>
                  </div>
                  <Switch defaultChecked={p.on} />
                </div>
              ))}
            </div>
            <Link href="/app/privacy">
              <Button variant="outline" size="sm" className="mt-3 w-full gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Central de privacidade
              </Button>
            </Link>
          </Card>
        </TabsContent>

        <TabsContent value="workspace" className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-[16px] font-bold text-white">N</span>
              <div className="flex-1">
                <p className="text-[14px] font-semibold">{db.workspace.name}</p>
                <p className="font-mono text-[10.5px] text-muted-foreground">taskflow.com.br/{db.workspace.slug}</p>
              </div>
              <Badge variant="success">Business</Badge>
            </div>
            <Separator className="my-4" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome do workspace"><Input defaultValue={db.workspace.name} /></Field>
              <Field label="Slug (URL)"><Input defaultValue={db.workspace.slug} /></Field>
              <Field label="Região"><Input defaultValue="Brazil South (São Paulo)" readOnly /></Field>
              <Field label="Residência de dados"><Input defaultValue={db.workspace.dataResidency} readOnly /></Field>
            </div>
            <div className="mt-3 rounded-lg border border-dashed bg-surface-2/40 p-2.5 text-[10.5px] text-muted-foreground">
              <span className="flex items-start gap-1.5">
                <Globe2 className="mt-0.5 h-3 w-3 shrink-0" />
                A residência de dados não pode ser alterada enquanto houver dados. O recurso exige solicitação formal ao suporte.
              </span>
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Retenção e exclusão do workspace</h3>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Ao encerrar a conta, os dados ficam em período de carência de 30 dias antes da exclusão definitiva.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button variant="outline" size="sm">Exportar todos os dados</Button>
              <Button variant="destructive" size="sm" className="gap-1.5"><Trash2 className="h-3.5 w-3.5" /> Encerrar workspace</Button>
              <Button variant="ghost" size="sm" className="ml-auto gap-1.5" onClick={resetDemo}><RotateCcw className="h-3.5 w-3.5" /> Restaurar demo</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-3">
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Tema</h3>
            <p className="text-[11px] text-muted-foreground">Preferência salva no seu navegador.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { id: "light", label: "Claro", icon: Sparkles },
                { id: "dark", label: "Escuro", icon: Palette },
                { id: "system", label: "Sistema", icon: Monitor },
              ].map((t) => {
                const active = t.id === "system" ? false : theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id === "system" ? "light" : (t.id as "light" | "dark"))}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl border p-3 transition-all hover:bg-accent",
                      active && "border-brand-500/50 bg-brand-500/[.06] shadow-[0_0_0_1px_rgba(59,102,246,.2)]",
                    )}
                  >
                    <span className={cn("grid h-10 w-full place-items-center rounded-lg border", t.id === "dark" ? "bg-slate-900" : "bg-slate-50")}>
                      <t.icon className={cn("h-4 w-4", t.id === "dark" ? "text-slate-300" : "text-slate-500")} />
                    </span>
                    <span className="text-[11.5px] font-medium">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Cor de destaque</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a.color}
                  onClick={() => setAccent(a.color)}
                  className={cn("group flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors hover:bg-accent", accent === a.color && "border-foreground/30")}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ background: a.color }} />
                  {a.name}
                  {accent === a.color && <Check className="h-3 w-3" />}
                </button>
              ))}
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[13px] font-semibold">Reduzir movimento</h3>
                <p className="text-[11px] text-muted-foreground">Desativa animações e transições não essenciais.</p>
              </div>
              <Switch checked={reduceMotion} onCheckedChange={setReduceMotion} />
            </div>
            <Separator className="my-3" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[13px] font-semibold">Densidade compacta</h3>
                <p className="text-[11px] text-muted-foreground">Mais linhas visíveis em listas e boards.</p>
              </div>
              <Switch />
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <h3 className="text-[13px] font-semibold">Autenticação multifator</h3>
              <Badge variant="success" className="ml-auto text-[9px]">ativo</Badge>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              TOTP via app autenticador + chave de segurança WebAuthn registrada. Obrigatório para Owners e Admins.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5"><KeyRound className="h-3.5 w-3.5" /> Gerenciar chaves</Button>
              <Button variant="ghost" size="sm" className="gap-1.5"><RefreshCw className="h-3.5 w-3.5" /> Códigos de recuperação</Button>
            </div>
          </Card>
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Senha</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <Field label="Senha atual"><Input type="password" placeholder="••••••••••" /></Field>
              <Field label="Nova senha" hint="Mín. 10 caracteres, maiúscula, número e símbolo"><Input type="password" placeholder="••••••••••" /></Field>
            </div>
            <p className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
              <Lock className="h-2.5 w-2.5" /> Hash Argon2id com pepper no Key Vault · último acesso {relativeTime(db.currentUser.lastActiveAt)}
            </p>
            <Button variant="brand" size="sm" className="mt-2">Atualizar senha</Button>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold">Sessões ativas</h3>
              <Button variant="ghost" size="sm" className="h-7 text-[11px] text-rose-600">Encerrar todas</Button>
            </div>
            <div className="mt-2 space-y-1.5">
              {db.sessions.map((s) => (
                <div key={s.id} className="flex items-center gap-2.5 rounded-lg border px-2.5 py-2">
                  <span className="grid h-7 w-7 place-items-center rounded-md bg-muted text-muted-foreground">
                    {s.device.includes("iPhone") ? <Smartphone className="h-3.5 w-3.5" /> : <Laptop className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-medium">
                      {s.device} · {s.browser}
                      {s.current && <Badge variant="success" className="ml-1.5 text-[8.5px]">este dispositivo</Badge>}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{s.location} · {s.ip} · {relativeTime(s.lastSeenAt)}</p>
                  </div>
                  {!s.current && <Button variant="ghost" size="sm" className="h-6 text-[10.5px]">Revogar</Button>}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-3">
          <Card className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1">
                <p className="text-[13px] font-semibold">Plano Business</p>
                <p className="text-[11px] text-muted-foreground">R$ 79/usuário/mês · cobrança anual · próximo ciclo em 30 dias</p>
              </div>
              <Button variant="outline" size="sm">Alterar plano</Button>
              <Button variant="brand" size="sm">Gerenciar pagamento</Button>
            </div>
            <Separator className="my-4" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Seats utilizados</span>
                  <span className="font-medium">{db.members.filter((m) => m.status !== "SUSPENDED").length} de {db.workspace.seats}</span>
                </div>
                <Progress value={(12 / db.workspace.seats) * 100} className="mt-1 h-1.5" />
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Armazenamento</span>
                  <span className="font-medium">{db.workspace.storageUsedGb} GB de 1 TB</span>
                </div>
                <Progress value={(db.workspace.storageUsedGb / db.workspace.storageLimitGb) * 100} className="mt-1 h-1.5" indicatorClassName="bg-emerald-500" />
              </div>
            </div>
          </Card>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              { label: "SSO SAML + SCIM", desc: "Azure Entra ID, Okta", on: true },
              { label: "Auditoria estendida", desc: "retenção de 2 anos", on: true },
              { label: "DPO dedicado", desc: "canal direto com especialista", on: true },
            ].map((f) => (
              <Card key={f.label} className="p-3.5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  <p className="text-[11.5px] font-semibold">{f.label}</p>
                </div>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground">{f.desc}</p>
              </Card>
            ))}
          </div>
          <Card className="p-4">
            <h3 className="text-[13px] font-semibold">Faturas</h3>
            <div className="mt-2 divide-y">
              {[
                { id: "INV-2026-011", date: "01 nov 2026", value: "R$ 3.792,00", status: "paga" },
                { id: "INV-2026-010", date: "01 out 2026", value: "R$ 3.792,00", status: "paga" },
                { id: "INV-2026-009", date: "01 set 2026", value: "R$ 3.002,00", status: "paga" },
              ].map((f) => (
                <div key={f.id} className="flex items-center gap-2 py-2 text-[11.5px]">
                  <span className="font-mono text-[10.5px] text-muted-foreground">{f.id}</span>
                  <span>{f.date}</span>
                  <span className="font-medium">{f.value}</span>
                  <Badge variant="success" className="ml-auto text-[9px]">{f.status}</Badge>
                  <Button variant="ghost" size="sm" className="h-6 text-[10.5px]">Baixar</Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
