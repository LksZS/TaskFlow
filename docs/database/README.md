# Modelo de dados

Schema completo em [`packages/database/prisma/schema.prisma`](../../packages/database/prisma/schema.prisma).

## Hierarquia

```
Workspace
└── Space (opcionalmente privado)
    └── Folder (opcional)
        └── Project
            └── TaskList
                └── Task
                    ├── Task (subtarefa, auto-relacionamento)
                    ├── TaskAssignee
                    ├── TaskComment
                    ├── Attachment
                    ├── ChecklistItem
                    ├── TaskLabel → Label
                    ├── TaskDependency (bloqueia / é bloqueada por)
                    └── TaskFieldValue → CustomField
```

## Entidades transversais

| Entidade | Função |
|---|---|
| `WorkspaceMember` | vínculo usuário ↔ workspace com papel |
| `Role` | papéis customizados por workspace |
| `Invite` | convites com token expirável (7 dias) |
| `ActivityLog` | histórico append-only por agregado |
| `Notification` | in-app com `actionUrl` |
| `OutboxEvent` | transactional outbox |
| `Webhook` / `AutomationRule` | integrações e automações |
| `SavedView` | filtros e visualizações compartilhadas |

## Privacidade & Compliance

| Entidade | Finalidade LGPD |
|---|---|
| `ConsentRecord` | evidência versionada de consentimento (art. 8º) |
| `PrivacyRequest` | DSAR com protocolo e SLA (art. 18) |
| `DataExportRequest` | portabilidade com expiração (art. 18, V) |
| `DataProcessingRecord` | RoPA (art. 37) |
| `RetentionPolicy` | retenção e descarte (art. 16) |
| `SecurityIncident` + `IncidentTimelineEntry` | resposta a incidentes (art. 48) |
| `AuditLog` | prestação de contas (art. 6º, X) |
| `PrivacyPolicyVersion` | histórico de políticas |

## Índices críticos

```sql
-- listagem de board por projeto
CREATE INDEX ON "Task" ("projectId", status, position) WHERE "deletedAt" IS NULL;
-- fila do outbox
CREATE INDEX ON "OutboxEvent" (status, "createdAt") WHERE status = 'PENDING';
-- notificações não lidas
CREATE INDEX ON "Notification" ("userId", "readAt");
-- DSARs por prazo
CREATE INDEX ON "PrivacyRequest" (status, "slaDeadline");
```

## Migrations

```bash
pnpm db:generate       # client tipado
pnpm db:migrate        # migração de desenvolvimento
pnpm --filter @taskflow/database migrate:deploy   # produção
pnpm db:seed           # dados de demonstração (Nexa Digital)
```

> O ambiente de preview deste repositório usa um dataset em memória
> (`apps/web/src/lib/data`) espelhando exatamente estes agregados, para que a
> demonstração funcione sem infraestrutura. O schema Prisma é a fonte de
> verdade do contrato persistente.
