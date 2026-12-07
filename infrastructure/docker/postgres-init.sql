-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ─── Isolamento multi-tenant em nível de banco ────────────────────────────────
-- Além do guard aplicacional, cada tabela organizacional tem workspaceId
-- NOT NULL e RLS habilitado. O owner da conexão (app) define o tenant via
-- SET LOCAL app.current_workspace = '<id>' dentro da transação.
--
-- Exemplo (aplicado após a primeira migration do Prisma):
--
--   ALTER TABLE "Task" ENABLE ROW LEVEL SECURITY;
--   CREATE POLICY task_isolation ON "Task"
--     USING ("workspaceId" = current_setting('app.current_workspace', true));
--
--   ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
--   CREATE POLICY project_isolation ON "Project"
--     USING ("workspaceId" = current_setting('app.current_workspace', true));
--
-- O papel de aplicação nunca recebe BYPASSRLS. Migrations usam um papel
-- separado (taskflow_migrator) com privilégios elevados.
CREATE ROLE taskflow_app NOLOGIN;
COMMENT ON ROLE taskflow_app IS 'Papel de runtime: RLS sempre ativo, sem BYPASSRLS';

-- Função de auditoria: impede UPDATE/DELETE no AuditLog (append-only)
CREATE OR REPLACE FUNCTION prevent_audit_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AuditLog é append-only: UPDATE/DELETE bloqueados';
END;
$$ LANGUAGE plpgsql;

-- Índices recomendados para consultas quentes (criados após migration)
-- CREATE INDEX CONCURRENTLY task_workspace_status_idx ON "Task" ("workspaceId", status) WHERE "deletedAt" IS NULL;
-- CREATE INDEX CONCURRENTLY outbox_pending_idx ON "OutboxEvent" (status, "createdAt") WHERE status = 'PENDING';
