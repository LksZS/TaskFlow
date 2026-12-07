# TaskFlow API — `/api/v1`

Base: `http://localhost:4000/api/v1` · OpenAPI interativo em `/api/docs`.

## Autenticação

```http
POST /auth/register     → cria conta + workspace + consentimento (v3.2)
POST /auth/login        → accessToken (15m) + refreshToken (7d, httpOnly)
POST /auth/refresh      → rotaciona refresh; reuso revoga a família
POST /auth/logout       → revoga sessão
GET  /auth/me           → perfil, workspaces e consentimentos ativos
```

Headers obrigatórios nas rotas organizacionais:

```http
Authorization: Bearer <accessToken>
x-workspace-id: ws_nexa
```

## Tarefas

```http
GET    /tasks?projectId=&status=&assigneeId=
GET    /tasks/:id
POST   /tasks                 # outbox task.created
PATCH  /tasks/:id             # outbox task.updated
POST   /tasks/:id/move        # kanban com posição fracionária
DELETE /tasks/:id             # soft delete (30 dias)
```

Exemplo de criação:

```bash
curl -X POST http://localhost:4000/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "x-workspace-id: ws_nexa" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implementar SSO com Entra ID",
    "projectId": "prj_atlas",
    "listId": "lst_atlas_sprint",
    "status": "todo",
    "priority": "urgent",
    "assigneeIds": ["u_rafael"],
    "dueDate": "2026-12-15T18:00:00.000Z"
  }'
```

## Privacidade (LGPD)

```http
GET   /privacy/requests              # DSARs do workspace
POST  /privacy/requests              # abre DSAR (SLA 15 dias)
PATCH /privacy/requests/:id          # avança status + evidência
GET   /privacy/requests/metrics      # abertos, concluídos, em atraso
GET   /privacy/consents              # consentimentos versionados
POST  /privacy/consents              # concede/revoga com IP e user-agent
GET   /privacy/retention             # políticas
POST  /privacy/retention             # cria política
POST  /privacy/retention/run         # executa (idempotente, auditado)
GET   /privacy/incidents             # incidentes + timeline
POST  /privacy/incidents             # calcula prazo de 3 dias úteis
POST  /privacy/exports               # exportação assíncrona (7 dias)
```

## Relatórios

```http
GET /reports/overview?weeks=8
GET /reports/throughput
GET /projects/:id/stats
```

## Erros

```json
{
  "statusCode": 403,
  "error": "Forbidden",
  "message": "Permissão \"task:delete\" necessária (papel atual: MEMBER)",
  "requestId": "8b1c…",
  "timestamp": "2026-12-07T14:02:11.000Z",
  "path": "/api/v1/tasks/tsk_1"
}
```

## Rate limiting

- Global: 120 req/min por IP.
- Login: 10 req/min por IP (além do bloqueio de conta após 5 falhas).
- Exportações: 5/hora por usuário.
