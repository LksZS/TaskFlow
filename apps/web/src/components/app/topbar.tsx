"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  CircleDot,
  Command,
  HelpCircle,
  Inbox,
  Mail,
  MessageSquare,
  Moon,
  PanelLeft,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  UserPlus,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tip } from "@/components/ui/tooltip";
import { cn, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import * as db from "@/lib/data";

const PRESENCE = [
  { id: "u_marina", state: "online" as const },
  { id: "u_rafael", state: "online" as const },
  { id: "u_bruno", state: "online" as const },
  { id: "u_camila", state: "away" as const },
  { id: "u_helena", state: "online" as const },
  { id: "u_livia", state: "offline" as const },
];

const NOTIF_ICON: Record<string, React.ElementType> = {
  MENTION: MessageSquare,
  COMMENT: MessageSquare,
  TASK_ASSIGNED: CircleDot,
  DUE_SOON: Bell,
  PRIVACY: ShieldAlert,
  SECURITY: ShieldAlert,
  SYSTEM: Sparkles,
};

export function Topbar({ onOpenSearch, onOpenMobileNav }: { onOpenSearch: () => void; onOpenMobileNav?: () => void }) {
  const { theme, toggleTheme, notifications, markAllNotificationsRead, markNotificationRead, unreadCount } = useStore();
  const [presenceOpen, setPresenceOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-xl lg:px-6">
      <button
        onClick={onOpenMobileNav}
        className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-accent lg:hidden"
        aria-label="Abrir navegação"
      >
        <PanelLeft className="h-4 w-4" />
      </button>

      <button
        onClick={onOpenSearch}
        className="group hidden h-8 w-full max-w-xs items-center gap-2 rounded-lg border bg-card px-2.5 text-[12.5px] text-muted-foreground transition-all hover:border-ring/50 hover:shadow-sm sm:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Buscar tarefas, projetos, pessoas…</span>
        <span className="kbd ml-auto">⌘K</span>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <Popover open={presenceOpen} onOpenChange={setPresenceOpen}>
          <PopoverTrigger asChild>
            <button className="hidden items-center gap-1 rounded-lg border bg-card px-2 py-1 text-[11.5px] text-muted-foreground transition-colors hover:bg-accent md:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-medium text-foreground">6</span> online
              <ChevronDown className="h-3 w-3" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64" align="end">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Presença em tempo real</p>
            <div className="space-y-1">
              {PRESENCE.map((p) => {
                const m = db.memberById(p.id);
                if (!m) return null;
                return (
                  <div key={p.id} className="flex items-center gap-2 rounded-md px-1 py-1 hover:bg-accent">
                    <Avatar name={m.name} size={22} status={p.state} />
                    <span className="truncate text-[12.5px]">{m.name}</span>
                    <span className="ml-auto text-[10px] capitalize text-muted-foreground">
                      {p.state === "online" ? "ativo" : p.state === "away" ? "ausente" : "offline"}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center gap-1.5 border-t pt-2 text-[10.5px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sincronizado via Socket.IO · Redis adapter
            </div>
          </PopoverContent>
        </Popover>

        <Tip label={theme === "light" ? "Tema escuro" : "Tema claro"}>
          <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Alternar tema">
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
        </Tip>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="relative" aria-label="Notificações">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8.5px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[380px] p-0" align="end">
            <div className="flex items-center justify-between border-b px-3 py-2.5">
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-semibold">Notificações</p>
                {unreadCount > 0 && <Badge variant="default" className="text-[9px]">{unreadCount} novas</Badge>}
              </div>
              <button onClick={markAllNotificationsRead} className="flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:underline dark:text-brand-400">
                <CheckCheck className="h-3 w-3" />
                Marcar todas
              </button>
            </div>
            <div className="max-h-[340px] overflow-y-auto">
              {notifications.length === 0 && (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <Inbox className="h-6 w-6 text-muted-foreground/40" />
                  <p className="text-[12px] text-muted-foreground">Nada por aqui.</p>
                </div>
              )}
              {notifications.map((n) => {
                const Icon = NOTIF_ICON[n.type] ?? Bell;
                const actor = n.actorId ? db.memberById(n.actorId) : null;
                return (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => markNotificationRead(n.id)}
                    className={cn(
                      "flex gap-2.5 border-b px-3 py-2.5 transition-colors last:border-0 hover:bg-accent/60",
                      !n.read && "bg-brand-500/[.035]",
                    )}
                  >
                    <span className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md", !n.read ? "bg-brand-500/12 text-brand-600" : "bg-muted text-muted-foreground")}>
                      <Icon className="h-3 w-3" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-[12px] leading-snug", !n.read ? "font-semibold" : "font-medium text-foreground/80")}>{n.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">{n.body}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground/70">
                        {actor ? `${actor.name.split(" ")[0]} · ` : ""}
                        {relativeTime(n.createdAt)}
                      </p>
                    </div>
                    {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />}
                  </Link>
                );
              })}
            </div>
            <Link href="/app/inbox" className="block border-t px-3 py-2 text-center text-[11.5px] font-medium text-brand-600 hover:bg-accent dark:text-brand-400">
              Ver caixa de entrada completa
            </Link>
          </PopoverContent>
        </Popover>

        <Tip label="Ajuda e atalhos">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Ajuda">
                <HelpCircle className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Ajuda</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/docs">
                  <Mail /> Documentação da API
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/legal/privacidade">
                  <ShieldAlert /> Política de Privacidade
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/docs">
                  <HelpCircle /> Central de ajuda
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5 text-[11px] text-muted-foreground">
                <p className="flex items-center justify-between">
                  Busca rápida <span className="kbd">⌘K</span>
                </p>
                <p className="mt-1 flex items-center justify-between">
                  Criar tarefa <span className="kbd">C</span>
                </p>
                <p className="mt-1 flex items-center justify-between">
                  Alternar tema <span className="kbd">⌘⇧L</span>
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </Tip>

        <div className="mx-1 h-5 w-px bg-border" />

        <Link href="/app/settings" className="flex items-center gap-2 rounded-lg p-1 pr-1.5 transition-colors hover:bg-accent">
          <Avatar name={db.currentUser.name} size={26} status="online" />
          <span className="hidden text-[12px] font-medium sm:block">{db.currentUser.name.split(" ")[0]}</span>
        </Link>
      </div>
    </header>
  );
}

export function TopbarSearchHint() {
  return (
    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
      <Command className="h-3 w-3" />
      <Check className="h-3 w-3" />
    </div>
  );
}
