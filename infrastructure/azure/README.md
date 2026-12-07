# Azure — TaskFlow

Infraestrutura declarativa (Bicep) para a região **Brazil South**, garantindo
residência de dados pessoais no Brasil conforme a LGPD.

```bash
az group create -n rg-taskflow-prod -l brazilsouth
az deployment group create -g rg-taskflow-prod -f infrastructure/azure/main.bicep \
  -p environment=prod
```

## Decisões

| Recurso | Escolha | Motivo |
|---|---|---|
| PostgreSQL Flexible Server | Zone redundant em prod | RPO/RTO e continuidade |
| Blob Storage | `allowBlobPublicAccess: false` | Anexos só via SAS de curta duração |
| Key Vault | RBAC + purge protection | Segredos sem credencial no app |
| Container Apps | ingress interno no worker | Superfície mínima |
| Sentinel | Regra de força bruta | Detecção prevista no art. 6º, VIII |
| Backup | 35 dias + teste trimestral | Requisito de continuidade |

## Rotina de backup e restauração

1. Backups automáticos do PostgreSQL (35 dias, PITR).
2. Export lógico semanal para container `backups` com imutabilidade (WORM).
3. Teste de restauração trimestral documentado em `docs/privacy/runbook-incidentes.md`.
