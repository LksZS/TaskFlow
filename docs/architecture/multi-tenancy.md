# Multi-tenancy e isolamento de dados

## Regra de ouro

> Nenhuma query organizacional sem `workspaceId`. Nenhum `workspaceId` vindo
> do corpo da requisição.

O tenant é sempre derivado da sessão autenticada + header `x-workspace-id`,
validado contra `WorkspaceMember`.

## Camada 1 — Guard aplicacional

```ts
@UseGuards(TenantGuard)
@Controller({ path: "tasks", version: "1" })
export class TasksController { ... }
```

`TenantGuard` consulta `WorkspaceMember` e injeta `user.workspaceId` e
`user.role` no request. Sem vínculo ativo → `403 Forbidden`.

## Camada 2 — Repositório escopado

```ts
list(workspaceId: string, filters) {
  return this.prisma.task.findMany({
    where: { workspaceId, deletedAt: null, ...filters },
  });
}
```

O `workspaceId` é parâmetro obrigatório — o compilador impede a omissão.

## Camada 3 — Row Level Security

```sql
SET LOCAL app.current_workspace = 'ws_nexa';

ALTER TABLE "Task" ENABLE ROW LEVEL SECURITY;
CREATE POLICY task_isolation ON "Task"
  USING ("workspaceId" = current_setting('app.current_workspace', true));
```

O Prisma aplica `SET LOCAL` no início de cada transação via `$extends`:

```ts
prisma.$extends({
  query: {
    $allOperations({ args, query }) {
      return prisma.$transaction([
        prisma.$executeRaw`SELECT set_config('app.current_workspace', ${ctx.workspaceId}, true)`,
        query(args),
      ]);
    },
  },
});
```

## Testes de isolamento (obrigatórios em CI)

1. Usuário do workspace A solicita `/tasks` com `x-workspace-id` de B → `403`.
2. Usuário de A solicita `/tasks/:id` de B → `404` (existe, mas fora do escopo).
3. Query direta no banco com `app.current_workspace` de B não retorna dados de A.
4. Export de DSAR de B não inclui registros de A.

## Espaços privados

Membros de um workspace podem ter acesso parcial: `SpaceMember` define quem vê
um espaço privado. `guest` nunca herda acesso a espaços privados, mesmo quando
o projeto é compartilhado.
