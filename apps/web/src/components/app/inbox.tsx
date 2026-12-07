"use client";

import * as React from "react";
import Link from "next/link";
import {
  Archive,
  AtSign,
  Bell,
  CheckCheck,
  CircleDot,
  Filter,
  Inbox as InboxIcon,
  Mail,
  MailOpen,
  MessageSquare,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { cn, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";

const ICONS: Record<string, React.ElementType> = {
  MENTION: AtSign,
  COMMENT: MessageSquare,
  TASK_ASSIGNED: CircleDot,
  DUE_SOON: Bell,
  PRIVACY: ShieldAlert,
  SECURITY: ShieldAlert,
  SYSTEM: Sparkles,
};

const FILTERS = [
  { id: "all", label: "Tudo" },
  { id: "unread", label: "Não lidas" },
  { id: "MENTION", label: "Menções" },
  { id: "PRIVACY", label: "Privacidade" },
  { id: "SECURITY", label: "Segurança" },
];

const PREFS = [
  { id: "inapp", label: "Notificações no app", desc: "Menções, atribuições e prazos", enabled: true },
  { id: "email", label: "Resumo diário por e-mail", desc: "Enviado às 08:00 no seu fuso", enabled: true },
  { id: "mention", label: "E-mail imediato para menções", desc: "Só menções diretas a você", enabled: true },
  { id: "privacy", label: "Alertas de privacidade", desc: "Novos DSARs e incidentes", enabled: true },
  { id: "marketing", label: "Novidades do produto", desc: "Base legal: consentimento", enabled: false },
];

export function InboxPage() {
  const { notifications, markAllNotificationsRead, markNotificationRead, unreadCount } = useStore();
  const [filter, setFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [prefs, setPrefs] = React.useState(PREFS);

  const visible = notifications.filter((n) => {
    if (filter === "unread" && n.read) return false;
    if (!["all", "unread"].includes(filter) && n.type !== filter) return false;
    if (query && !`${n.title} ${n.body}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 lg:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[22px] font-semibold tracking-[-0.02em]">
            Caixa de entrada
            {unreadCount > 0 && <Badge variant="default">{unreadCount} novas</Badge>}
          </h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            Menções, atribuições, prazos e alertas de privacidade consolidados.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead} className="gap-1.5">
          <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como lidas
        </Button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2 border-b pb-2">
            <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[11px] font-medium transition-all",
                    filter === f.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="relative ml-auto">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar…" className="h-7 w-36 pl-7 text-[11.5px]" />
            </div>
          </div>

          <div className="mt-1 divide-y overflow-hidden rounded-xl border bg-card">
            {visible.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-14 text-center">
                <InboxIcon className="h-7 w-7 text-muted-foreground/30" />
                <p className="text-[12.5px] text-muted-foreground">Nada aqui.</p>
              </div>
            )}
            {visible.map((n) => {
              const Icon = ICONS[n.type] ?? Bell;
              const actor = n.actorId ? db.memberById(n.actorId) : null;
              return (
                <Link
                  key={n.id}
                  href={n.href}
                  onClick={() => markNotificationRead(n.id)}
                  className={cn("flex gap-3 px-4 py-3 transition-colors hover:bg-accent/50", !n.read && "bg-brand-500/[.03]")}
                >
                  <span className={cn("mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg", !n.read ? "bg-brand-500/12 text-brand-600" : "bg-muted text-muted-foreground")}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={cn("truncate text-[12.5px]", !n.read ? "font-semibold" : "font-medium text-foreground/85")}>{n.title}</p>
                      {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />}
                      <span className="ml-auto shrink-0 text-[10px] text-muted-foreground/70">{relativeTime(n.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">{n.body}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      {actor && <Avatar name={actor.name} size={16} />}
                      <span className="text-[10px] text-muted-foreground/70">{actor?.name ?? "TaskFlow"}</span>
                      <Badge variant="muted" className="text-[8.5px] uppercase">{n.type.replace("_", " ").toLowerCase()}</Badge>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="text-[13px] font-semibold">Preferências de notificação</h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Controle por finalidade. Base legal registrada em cada consentimento.
            </p>
            <div className="mt-3 space-y-3">
              {prefs.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-medium">{p.label}</p>
                    <p className="text-[10.5px] text-muted-foreground">{p.desc}</p>
                  </div>
                  <Switch
                    checked={p.enabled}
                    onCheckedChange={(v) => setPrefs((prev) => prev.map((x) => (x.id === p.id ? { ...x, enabled: !!v } : x)))}
                  />
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <Link href="/app/privacy/consents">
              <Button variant="outline" size="sm" className="w-full gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5" /> Gerenciar consentimentos
              </Button>
            </Link>
          </Card>

          <Card className="p-4">
            <h2 className="text-[13px] font-semibold">Resumo</h2>
            <div className="mt-2.5 space-y-1.5 text-[11.5px]">
              <div className="flex justify-between"><span className="text-muted-foreground">Não lidas</span><span className="font-medium">{unreadCount}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Menções</span><span className="font-medium">{notifications.filter((n) => n.type === "MENTION").length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Alertas de privacidade</span><span className="font-medium">{notifications.filter((n) => n.type === "PRIVACY" || n.type === "SECURITY").length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-medium">{notifications.length}</span></div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1.5 text-[10px] text-muted-foreground">
              <Filter className="h-2.5 w-2.5" />
              Entrega via Socket.IO + worker de e-mail (RabbitMQ)
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
