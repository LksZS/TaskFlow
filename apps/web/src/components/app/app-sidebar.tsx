"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Boxes,
  Braces,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CircleCheckBig,
  Command,
  FolderKanban,
  Gauge,
  Gavel,
  Home,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  MoreHorizontal,
  PenTool,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  Zap,
  BookOpen,
  Lock,
  Plus,
  Building2,
  HelpCircle,
} from "lucide-react";
import { Logo } from "@/components/logo";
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
import { Tip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import * as db from "@/lib/data";
import { useStore } from "@/lib/store";

export const SPACE_ICONS: Record<string, React.ElementType> = {
  Rocket,
  Braces,
  PenTool,
  Megaphone,
  ShieldCheck,
  Boxes,
};

const primaryNav = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/my-tasks", label: "Minhas tarefas", icon: CircleCheckBig },
  { href: "/app/inbox", label: "Caixa de entrada", icon: Inbox, badge: "unread" },
];

const workspaceNav = [
  { href: "/app/projects", label: "Todos os projetos", icon: FolderKanban },
  { href: "/app/spaces", label: "Espaços", icon: Boxes },
  { href: "/app/team", label: "Pessoas", icon: Users },
  { href: "/app/reports", label: "Relatórios", icon: Gauge },
  { href: "/app/automations", label: "Automações", icon: Workflow },
];

const complianceNav = [
  { href: "/app/privacy", label: "Privacidade", icon: ShieldCheck },
  { href: "/app/privacy/incidents", label: "Incidentes", icon: Gavel },
  { href: "/app/privacy/audit", label: "Auditoria", icon: BookOpen },
];

function NavLink({
  href,
  label,
  icon: Icon,
  badge,
  active,
  collapsed,
  indent,
  dot,
  scope = "desktop",
}: {
  href: string;
  label: string;
  icon?: React.ElementType;
  badge?: string | number;
  active: boolean;
  collapsed: boolean;
  indent?: boolean;
  dot?: string;
  scope?: "desktop" | "mobile";
}) {
  const content = (
    <Link
      href={href}
      className={cn(
        "group relative flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium transition-colors",
        indent && !collapsed && "ml-3",
        active ? "bg-brand-500/10 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200" : "text-muted-foreground hover:bg-accent hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      {active && (
        <motion.span
          layoutId={`sidebar-active-${scope}`}
          className="absolute inset-y-1 -left-px w-[2.5px] rounded-full bg-brand-500"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      {dot ? (
        <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: dot }} />
      ) : (
        Icon && <Icon className={cn("h-[15px] w-[15px] shrink-0", active ? "text-brand-600 dark:text-brand-300" : "text-muted-foreground/80")} />
      )}
      {!collapsed && (
        <>
          <span className="truncate">{label}</span>
          {badge !== undefined && badge !== 0 && (
            <Badge variant="default" className="ml-auto h-4 min-w-4 justify-center rounded-full px-1 text-[10px] font-semibold">
              {badge}
            </Badge>
          )}
        </>
      )}
      {collapsed && badge !== undefined && badge !== 0 && (
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand-500" />
      )}
    </Link>
  );
  if (collapsed) {
    return (
      <Tip label={label} side="right">
        {content}
      </Tip>
    );
  }
  return content;
}

export function AppSidebar({ onOpenSearch, scope = "desktop" }: { onOpenSearch: () => void; scope?: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const { unreadCount, sidebarCollapsed, toggleSidebar } = useStore();
  const [expandedSpaces, setExpandedSpaces] = React.useState<Record<string, boolean>>({
    sp_produto: true,
    sp_eng: true,
  });

  const collapsed = sidebarCollapsed;
  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));

  return (
    <aside
      className={cn(
        "sticky top-0 z-30 flex h-svh shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200",
        collapsed ? "w-[60px]" : "w-[248px]",
      )}
    >
      {/* workspace switcher */}
      <div className={cn("flex h-14 items-center gap-2 border-b px-3", collapsed && "justify-center px-2")}>
        {collapsed ? (
          <Tip label="Nexa Digital · Business" side="right">
            <button className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-[13px] font-bold text-white">
              N
            </button>
          </Tip>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="group flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-accent">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-gradient-to-br from-brand-500 to-brand-700 text-[12px] font-bold text-white shadow-sm">
                  N
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold leading-tight">{db.workspace.name}</span>
                  <span className="block text-[10.5px] leading-tight text-muted-foreground">Business · 48 seats</span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
              <DropdownMenuItem className="gap-2">
                <span className="grid h-5 w-5 place-items-center rounded bg-brand-500 text-[10px] font-bold text-white">N</span>
                <span className="flex-1">Nexa Digital</span>
                <CircleCheckBig className="h-3.5 w-3.5 !text-brand-500" />
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <span className="grid h-5 w-5 place-items-center rounded bg-emerald-500 text-[10px] font-bold text-white">A</span>
                <span className="flex-1">Ateliê Norte</span>
                <Badge variant="muted" className="text-[9px]">Free</Badge>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-2">
                <Plus className="h-3.5 w-3.5" />
                Criar workspace
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <Settings className="h-3.5 w-3.5" />
                Configurações do workspace
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-2 py-3 no-scrollbar">
        <div className="space-y-0.5">
          <button
            onClick={onOpenSearch}
            className={cn(
              "mb-1.5 flex h-8 w-full items-center gap-2.5 rounded-md border border-dashed px-2 text-[12.5px] text-muted-foreground transition-colors hover:border-solid hover:bg-accent hover:text-foreground",
              collapsed && "justify-center border-0 px-0",
            )}
          >
            <Search className="h-[15px] w-[15px]" />
            {!collapsed && (
              <>
                <span>Buscar</span>
                <span className="kbd ml-auto">⌘K</span>
              </>
            )}
          </button>
          {primaryNav.map((item) => (
            <NavLink
              key={item.href}
              {...item}
              badge={item.badge === "unread" ? unreadCount : undefined}
              active={isActive(item.href)}
              collapsed={collapsed}
              scope={scope}
            />
          ))}
        </div>

        <div>
          {!collapsed && (
            <div className="mb-1 flex items-center justify-between px-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">Workspace</span>
              <Tip label="Novo projeto">
                <Link href="/app/projects" className="rounded p-0.5 text-muted-foreground/60 hover:bg-accent hover:text-foreground">
                  <Plus className="h-3 w-3" />
                </Link>
              </Tip>
            </div>
          )}
          <div className="space-y-0.5">
            {workspaceNav.map((item) => (
              <NavLink key={item.href} {...item} active={isActive(item.href)} collapsed={collapsed} scope={scope} />
            ))}
          </div>
        </div>

        <div>
          {!collapsed && (
            <div className="mb-1 flex items-center justify-between px-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">Espaços</span>
            </div>
          )}
          <div className="space-y-0.5">
            {db.spaces.map((space) => {
              const Icon = SPACE_ICONS[space.icon] ?? Boxes;
              const spaceProjects = db.projectsInSpace(space.id);
              const open = expandedSpaces[space.id] ?? false;
              const spaceActive = pathname.startsWith(`/app/spaces/${space.id}`);
              return (
                <div key={space.id}>
                  <button
                    onClick={() => setExpandedSpaces((p) => ({ ...p, [space.id]: !open }))}
                    className={cn(
                      "group flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] font-medium transition-colors hover:bg-accent",
                      spaceActive && "bg-accent text-foreground",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    <span className="relative grid h-[18px] w-[18px] shrink-0 place-items-center">
                      <Icon className="h-[15px] w-[15px]" style={{ color: space.color }} />
                      {space.isPrivate && (
                        <Lock className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-sidebar text-muted-foreground" strokeWidth={3} />
                      )}
                    </span>
                    {!collapsed && (
                      <>
                        <span className="truncate text-foreground/90">{space.name}</span>
                        <ChevronDown
                          className={cn("ml-auto h-3 w-3 shrink-0 text-muted-foreground/50 transition-transform", open && "rotate-0", !open && "-rotate-90")}
                        />
                      </>
                    )}
                  </button>
                  <AnimatePresence initial={false}>
                    {open && !collapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <div className="ml-[13px] space-y-0.5 border-l pl-2">
                          {spaceProjects.map((p) => (
                            <Link
                              key={p.id}
                              href={`/app/projects/${p.id}`}
                              className={cn(
                                "flex h-7 items-center gap-2 rounded-md px-2 text-[12.5px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                                pathname === `/app/projects/${p.id}` && "bg-accent font-medium text-foreground",
                              )}
                            >
                              <span className="h-1.5 w-1.5 shrink-0 rounded-[2px]" style={{ background: p.color }} />
                              <span className="truncate">{p.name.split(" — ")[0]}</span>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          {!collapsed && (
            <div className="mb-1 px-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">Compliance</span>
            </div>
          )}
          <div className="space-y-0.5">
            {complianceNav.map((item) => (
              <NavLink key={item.href} {...item} active={isActive(item.href)} collapsed={collapsed} scope={scope} />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t p-2">
        {!collapsed && (
          <div className="mb-2 rounded-lg border bg-gradient-to-br from-brand-500/[.07] to-transparent p-2.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-brand-500" />
              <p className="text-[11px] font-semibold">Demo interativa</p>
            </div>
            <p className="mt-1 text-[10.5px] leading-snug text-muted-foreground">
              Dados fictícios da Nexa Digital. Explore à vontade.
            </p>
          </div>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={cn("flex w-full items-center gap-2 rounded-lg p-1.5 text-left transition-colors hover:bg-accent", collapsed && "justify-center")}>
              <Avatar name={db.currentUser.name} size={26} status="online" />
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium leading-tight">{db.currentUser.name}</span>
                    <span className="block truncate text-[10px] leading-tight text-muted-foreground">{db.currentUser.title}</span>
                  </span>
                  <MoreHorizontal className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-60">
            <div className="flex items-center gap-2.5 px-2 py-2">
              <Avatar name={db.currentUser.name} size={34} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{db.currentUser.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{db.currentUser.email}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/app/settings">
                <Settings /> Configurações
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/app/settings/security">
                <Lock /> Segurança e sessões
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/app/privacy">
                <ShieldCheck /> Central de privacidade
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/docs">
                <BookOpen /> Documentação
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/">
                <HelpCircle /> Voltar ao site
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <button
          onClick={toggleSidebar}
          className={cn(
            "mt-1 flex h-7 w-full items-center gap-2 rounded-md px-2 text-[11.5px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? <ChevronsRight className="h-3.5 w-3.5" /> : <><ChevronsLeft className="h-3.5 w-3.5" /> Recolher</>}
        </button>
      </div>
    </aside>
  );
}

export function MobileSidebarButton({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon-sm" onClick={onOpenSearch} aria-label="Buscar">
        <Search className="h-4 w-4" />
      </Button>
    </div>
  );
}

export const quickLinks = [
  { label: "Home", href: "/app", icon: LayoutDashboard },
  { label: "Minhas tarefas", href: "/app/my-tasks", icon: ListChecks },
  { label: "Inbox", href: "/app/inbox", icon: Bell },
  { label: "Privacidade", href: "/app/privacy", icon: ShieldCheck },
];
