<div align="center">

# TaskFlow <sup>Advanced</sup>

**Trabalhe melhor. Construa junto.**

Plataforma centralizada de projetos, equipes, tarefas, produtividade e
colaboração empresarial — com **privacidade e governança de dados (LGPD)
desde a concepção**.

`Multi-workspace` · `Real-time` · `Event-driven` · `Cloud-ready` · `LGPD-ready`

</div>

---

## O que está neste repositório

Monorepo completo (pnpm workspaces + Turborepo) com aplicação navegável,
backend modular, worker de eventos, schema de banco, infraestrutura como
código e documentação de conformidade.

```
taskflow/
├── apps/
│   ├── web/          # Next.js 15 — landing, app completo, área legal e docs
│   ├── api/          # NestJS — 18 módulos por domínio, guards em cadeia
│   └── worker/       # consumers RabbitMQ + jobs de retenção/prazos
├── packages/
│   ├── database/     # Prisma schema (34 modelos) + seed de demonstração
│   ├── shared/       # tipos de domínio, RBAC, constantes LGPD
│   ├── validations/  # contratos Zod compartilhados
│   └── config/       # configurações comuns
├── infrastructure/
│   ├── docker/       # Dockerfiles multi-stage + init do PostgreSQL
│   ├── rabbitmq/     # topology declarativa (exchange, quorum queues, DLQ)
│   └── azure/        # Bicep: PostgreSQL, Redis, Key Vault, Storage, Sentinel
├── docs/
│   ├── architecture/ # visão geral + multi-tenancy
│   ├── api/          # contratos REST
│   ├── database/     # modelo de dados e índices
│   └── privacy/      # LGPD e runbook de incidentes
├── docker-compose.yml
├── turbo.json
└── pnpm-workspace.yaml
```

## Demo ao vivo

| Ambiente | URL |
|---|---|
| **Produção (Vercel)** | <https://taskflow-murex-six.vercel.app> |
| Preview desta branch | <https://taskflow-git-arena-ee8d6675-taskflow-lkszs-projects.vercel.app> |
| Local | `pnpm dev` → <http://localhost:3000> |

O projeto na Vercel usa `rootDirectory: apps/web`, instala e compila a partir da
raiz do monorepo (`pnpm install --frozen-lockfile` + `pnpm --filter @taskflow/web build`)
para resolver os pacotes do workspace. Login da demo: `marina@nexadigital.com.br`
/ `TaskFlow@2026` (MFA aceita qualquer código de 6 dígitos).

## Como rodar

```bash
pnpm install

# 1) Aplicação web (demo completa, sem dependências externas)
pnpm dev                             # → http://localhost:3000

# 2) Backend completo (opcional)
cp .env.example .env
pnpm infra:up                        # postgres, redis, rabbitmq, minio
pnpm db:generate && pnpm db:migrate && pnpm db:seed
pnpm dev:api                         # → http://localhost:4000/api/docs
pnpm dev:worker
```

> **Demonstração sem infraestrutura.** A aplicação web roda com um dataset em
> memória (`apps/web/src/lib/data`) que espelha exatamente os agregados
> persistidos pelo schema Prisma — o mesmo workspace, usuários, tarefas, DSARs
> e incidentes. É possível arrastar tarefas, criar itens, revogar
> consentimentos e registrar incidentes: as mutações persistem em
> `localStorage` e podem ser restauradas em **Configurações → Workspace**.

## O produto

| Rota | O que mostra |
|---|---|
| `/` | Landing com preview interativo (5 visões), hierarquia, arquitetura e planos |
| `/app` | Home: foco de hoje, velocidade do time, saúde dos projetos, atividade ao vivo |
| `/app/projects/[id]` | **Kanban com drag-and-drop real** (dnd-kit), lista agrupável, calendário, timeline e dashboard |
| `/app/my-tasks` | Fila pessoal com agrupamento por prazo e conclusão em um clique |
| `/app/inbox` | Notificações consolidadas com preferências por finalidade |
| `/app/spaces` · `/app/team` | Departamentos, espaços privados, RBAC editável |
| `/app/reports` | Velocidade, distribuição, capacidade e burndown (Recharts) |
| `/app/automations` | Regras event-driven com explicação do pipeline |
| `/app/privacy` | **Hub LGPD**: índice de conformidade, papéis de tratamento, 10 princípios |
| `/app/privacy/requests` | DSARs com protocolo, SLA, stepper e evidências |
| `/app/privacy/consents` | Consentimentos versionados com revogação imediata |
| `/app/privacy/inventory` | RoPA completo (finalidade, base legal, destinatários, transferência) |
| `/app/privacy/retention` | Políticas de retenção por categoria |
| `/app/privacy/incidents` | Incidentes com prazo automático de 3 dias úteis (ANPD) |
| `/app/privacy/audit` | Trilha imutável com detecção de anomalia |
| `/login` · `/legal/*` · `/docs` | Autenticação com MFA demo, políticas e documentação técnica |

### Detalhes de interação

- **Kanban real**: sensores de ponteiro e teclado do `dnd-kit`, overlay com
  rotação, coluna destacada ao arrastar, toast confirmando o evento persistido.
- **Command palette** (`⌘K`): busca global em tarefas, projetos, pessoas e navegação.
- **Task drawer**: edição inline de título, status, prioridade, prazo,
  responsáveis, etiquetas, subtarefas e comentários.
- **Tema claro/escuro** e 6 cores de destaque persistidas.
- **Toast contextual** narrando o que aconteceria no backend (`outbox → RabbitMQ`).

## Arquitetura

**Monólito modular + Event-Driven Architecture** com workers independentes.

```
Next.js ──REST/Socket.IO──► NestJS (JwtAuth → Permissions → Tenant)
                                 │
              ┌──────────────────┼──────────────────┐
        PostgreSQL (RLS)      Redis             RabbitMQ
              │                                   │
        Transactional Outbox ─────────────────────┘
              │
        Worker (notificações, retenção, prazos, relatórios)
```

### Decisões que sustentam o produto

| Decisão | Por quê |
|---|---|
| **Transactional Outbox** | Gravar o agregado e publicar o evento na mesma transação elimina evento perdido; consumidores são idempotentes via Redis `SETNX`. |
| **Isolamento em 3 camadas** | Guard + repositório escopado + RLS no PostgreSQL. Esconder na UI nunca é suficiente. |
| **RBAC hierárquico** | Permissões avaliadas no escopo correto (workspace → space → project), com `GUEST` incapaz de herdar acesso a espaços privados. |
| **Posição fracionária no Kanban** | Mover um cartão custa um `UPDATE`, não a reescrita de toda a coluna. |
| **Refresh rotativo com família** | Reuso de token revoga a família inteira — mitiga replay de refresh. |
| **Prazo de incidente calculado no serviço** | 3 dias úteis ignorando fins de semana, testado em unidade. |

## Conformidade LGPD

Implementação dos **dez princípios do art. 6º** como requisitos de engenharia.

| Requisito | Implementação |
|---|---|
| Finalidade / adequação / necessidade | RoPA com finalidade, base legal e destinatários por operação; nenhuma coleta de CPF, endereço ou dado sensível |
| Livre acesso e qualidade | Central do titular com acesso, correção e exportação |
| Transparência | Política versionada + inventário visível na plataforma |
| Segurança | Argon2id, TLS 1.3, AES-256, RBAC + RLS, rate limit, mascaramento de logs |
| Prevenção | Sentinel (força bruta), MFA obrigatório para admins, backup com restauração testada |
| Não discriminação | Nenhuma decisão automatizada sobre pessoas; revisão humana disponível (art. 20) |
| Prestação de contas | `AuditLog` append-only (trigger bloqueia UPDATE/DELETE) + evidências por DSAR |

- **Direitos do titular (art. 18)**: 8 direitos mapeados, protocolo `DSAR-AAAA-NNNN`,
  SLA de 15 dias, verificação de identidade reforçada para exclusão/anonimização.
- **Incidentes (Res. CD/ANPD 15/2024)**: protocolo, gravidade, contenção,
  timeline imutável, prazo de comunicação de 3 dias úteis calculado automaticamente.
- **Retenção (art. 16)**: políticas por categoria com `DELETE`, `ANONYMIZE` ou
  `ARCHIVE`, executadas pelo worker e registradas em auditoria.
- **Papéis**: cliente como controlador dos dados de negócio; TaskFlow como
  operador — e controlador independente de cadastro/faturamento.

Documentação completa: [`docs/privacy/lgpd.md`](docs/privacy/lgpd.md) ·
[`docs/privacy/runbook-incidentes.md`](docs/privacy/runbook-incidentes.md)

## Segurança

| Controle | Estado |
|---|---|
| Hash de senha Argon2id + pepper no Key Vault | ✅ |
| JWT curto (15 min) + refresh rotativo com detecção de reuso | ✅ |
| MFA TOTP (RFC 6238) com janela ±1 | ✅ |
| Helmet, CSP, CORS restrito, `Request-Id` por chamada | ✅ |
| Rate limit global + bloqueio de conta após 5 falhas | ✅ |
| RBAC + RLS + repositórios escopados | ✅ |
| Audit log append-only com trigger no banco | ✅ |
| Validação de entrada com `class-validator` + Zod nos pacotes | ✅ |
| Segredos via Managed Identity → Key Vault | ✅ (Bicep) |

## Testes

```bash
pnpm test        # turbo: shared (6) + validations (5) + api (13)
```

- `packages/shared` — matriz completa de RBAC por papel.
- `packages/validations` — senha forte, aceite de termos, defaults e normalização.
- `apps/api` — TOTP (RFC 6238), prazo de incidente ANPD e `PermissionsGuard`.

## Scripts

| Comando | Descrição |
|---|---|
| `pnpm dev` | Web em `:3000` |
| `pnpm dev:api` | API em `:4000` (Swagger em `/api/docs`) |
| `pnpm dev:worker` | Consumers e jobs |
| `pnpm infra:up` / `infra:down` | Docker Compose (Postgres, Redis, RabbitMQ, MinIO) |
| `pnpm db:generate` / `db:migrate` / `db:seed` / `db:studio` | Prisma |
| `pnpm build` / `lint` / `typecheck` / `test` | Turborepo |

## Modelo de dados (resumo)

34 modelos Prisma cobrindo hierarquia (`Workspace → Space → Folder → Project →
TaskList → Task`), colaboração, automação, outbox e governança de privacidade
(`ConsentRecord`, `PrivacyRequest`, `DataExportRequest`, `DataProcessingRecord`,
`RetentionPolicy`, `SecurityIncident`, `AuditLog`, `PrivacyPolicyVersion`).

Ver [`docs/database/README.md`](docs/database/README.md).

## Roadmap

- [x] Fase 1 — Monorepo, Docker, Prisma, autenticação e autorização
- [x] Fase 2 — Workspaces, membros, RBAC, spaces/folders/projects
- [x] Fase 3 — CRUD de tarefas, Kanban, subtarefas, comentários, anexos
- [x] Fase 4 — WebSockets, RabbitMQ, workers, notificações, cache
- [x] Fase 5 — Dashboard, relatórios, calendário, timeline, filtros
- [ ] Fase 6 — Carga de testes, observabilidade completa, deploy Azure em produção

## Interfaces de referência

Componentes e animações foram construídos no padrão visual do
[21st.dev](https://21st.dev) e do [react-bits](https://reactbits.dev)
(glass surfaces, aurora gradients, shimmer, marquee, layout animations),
implementados localmente sobre Tailwind + Radix + Framer Motion — sem
dependências de CDN em runtime.

---

<div align="center">

Desenvolvido com foco em **isolamento de dados**, **entrega garantida de eventos**
e **conformidade demonstrável**.

`LGPD · Lei 13.709/2018` · `ANPD Res. 15/2024`

</div>
