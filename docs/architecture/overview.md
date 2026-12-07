# Arquitetura — Visão geral

TaskFlow adota **Monólito Modular + Event-Driven Architecture** com workers
independentes. O objetivo é ter organização de domínio desde o início sem a
complexidade operacional de dezenas de microsserviços.

```
┌──────────────────────────────────────────────────────────────────────┐
│  apps/web — Next.js 15 (App Router)                                  │
│  Dashboard · Kanban · Lista · Calendário · Timeline · Privacidade    │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ REST /api/v1 (JSON) + Socket.IO
┌───────────────────────────────▼──────────────────────────────────────┐
│  apps/api — NestJS                                                   │
│  Auth · Users · Workspaces · Tasks · Projects · Privacy · Reports    │
│  Guards: JwtAuth → Permissions (RBAC) → Tenant (isolamento)          │
└──────┬─────────────────────┬───────────────────────┬─────────────────┘
       │                     │                       │
┌──────▼──────┐    ┌─────────▼────────┐    ┌─────────▼──────────┐
│ PostgreSQL  │    │ Redis            │    │ RabbitMQ           │
│ Prisma + RLS│    │ cache · presença │    │ topic + DLQ        │
└──────┬──────┘    └──────────────────┘    └─────────┬──────────┘
       │                                            │
       │      Transactional Outbox (mesma transação)│
       └──────────────► OutboxEvent ◄───────────────┘
                              │
┌─────────────────────────────▼────────────────────────────────────────┐
│  apps/worker — consumers + jobs                                      │
│  notificações · e-mails · retenção · anonimização · relatórios       │
└──────────────────────────────────────────────────────────────────────┘
```

## Fluxo de um evento (`task.created`)

1. `POST /api/v1/tasks` — o frontend envia a requisição.
2. `JwtAuthGuard` valida o token; `TenantGuard` confirma vínculo com o workspace;
   `PermissionsGuard` avalia `task:create` sobre o papel efetivo.
3. O serviço abre uma transação: grava a `Task`, o `ActivityLog` e um
   `OutboxEvent` (`status = PENDING`) **atomicamente**.
4. O `OutboxPublisher` lê pendentes com `FOR UPDATE SKIP LOCKED`, publica em
   `taskflow.events` (exchange `topic`) e marca `PUBLISHED`.
5. O worker consome com ack manual, deduplica por `messageId` no Redis e cria
   `Notification` + e-mail.
6. `RealtimeGateway` (Socket.IO) emite `notification:new` para o workspace.
7. Redis mantém presença e cache de leitura (TTL curto, invalidação por evento).

## Por que Outbox

Sem outbox, é possível gravar a tarefa e falhar a publicação da fila —
resultado: notificação perdida e inconsistência silenciosa. Com outbox, a
garantia é **at-least-once**: consumidores precisam ser idempotentes, o que é
implementado com a chave `evt:seen:<messageId>` no Redis.

## Isolamento multi-tenant

Três camadas, todas obrigatórias:

1. **Guard** — `TenantGuard` resolve o workspace do header `x-workspace-id` e
   valida `WorkspaceMember.status = ACTIVE`.
2. **Repositório** — todo método recebe `workspaceId` obrigatório;
   nunca existe `findMany({})` sem filtro de tenant.
3. **Banco** — RLS (`ROW LEVEL SECURITY`) com `app.current_workspace` definido
   por transação. O papel de runtime não tem `BYPASSRLS`.

Detalhes em [`multi-tenancy.md`](./multi-tenancy.md).

## Módulos do backend

| Módulo | Responsabilidade |
|---|---|
| `auth` | Login, registro, MFA, sessões, refresh rotativo |
| `users` | Perfil e gestão de usuários |
| `workspaces` | Organizações, planos, seats, convites |
| `members` | Participação e papéis por escopo |
| `permissions` | RBAC hierárquico |
| `spaces` / `projects` / `folders` / `lists` | Estrutura organizacional |
| `tasks` | Tarefas, subtarefas, dependências, recorrência |
| `comments` / `attachments` | Colaboração e arquivos privados |
| `notifications` | In-app e e-mail |
| `activity` | Histórico por agregado |
| `reports` | Indicadores agregados |
| `realtime` | Gateway Socket.IO |
| `privacy` | LGPD: DSAR, consentimento, RoPA, retenção, incidentes, auditoria |

## Deploy do frontend (Vercel)

O app web é publicado na Vercel a partir do monorepo, sem duplicar código:

```jsonc
// apps/web/vercel.json
{
  "framework": "nextjs",
  "installCommand": "cd ../.. && pnpm install --frozen-lockfile",
  "buildCommand": "cd ../.. && pnpm --filter @taskflow/web build",
  "outputDirectory": ".next"
}
```

- `rootDirectory: apps/web` no projeto; `sourceFilesOutsideRootDirectory` habilitado.
- `postinstall` na raiz compila `@taskflow/shared` e `@taskflow/validations` para
  `dist/` (a API consome CommonJS; o web transpila via `transpilePackages`).
- Next.js ≥ 15.2 é obrigatório: a Vercel bloqueia o deploy de versões afetadas
  por CVE-2025-29927 (`VULNERABLE_NEXTJS_VERSION`). O repositório usa 15.5.29.
- API e worker rodam em Container Apps (ver `infrastructure/azure`), não na Vercel,
  porque precisam de conexão persistente com Postgres, Redis, RabbitMQ e Socket.IO.
