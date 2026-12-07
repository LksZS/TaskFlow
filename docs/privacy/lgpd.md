# Conformidade LGPD — como o TaskFlow implementa

Base legal: Lei 13.709/2018 (LGPD) e Resolução CD/ANPD nº 15/2024.

## 1. Dez princípios do art. 6º → requisitos de engenharia

| Princípio | Implementação |
|---|---|
| **Finalidade** | Cada `DataProcessingRecord` declara propósito específico; nenhuma coleta sem registro no RoPA. |
| **Adequação** | Campos coletados mapeados por finalidade no inventário; revisão trimestral. |
| **Necessidade** | Não coletamos CPF, endereço residencial nem dados sensíveis. Minimização por padrão. |
| **Livre acesso** | Central de Privacidade com visualização e exportação em 1 clique. |
| **Qualidade** | Edição de perfil com auditoria; correção rastreável (DSAR de correção). |
| **Transparência** | Política versionada (`PrivacyPolicyVersion`) + RoPA visível na plataforma. |
| **Segurança** | Argon2id, TLS 1.3, AES-256, RBAC + RLS, rate limit, mascaramento de logs. |
| **Prevenção** | Alertas de anomalia no Sentinel, MFA obrigatório para admins, testes de restauração. |
| **Não discriminação** | Nenhuma decisão automatizada sobre pessoas; revisão humana disponível (art. 20). |
| **Prestação de contas** | `AuditLog` append-only + evidências anexadas a cada DSAR e incidente. |

## 2. Ciclo de vida dos dados

```
Coleta → Finalidade documentada → Base legal → Retenção definida → Descarte/Anonimização
   │                                                                        │
   └── ConsentRecord (se consentimento) ─── revogação ──────────────────────┘
```

- **Coleta** limitada a: identificação, autenticação, organizacional,
  operacional, comunicação, técnico e arquivos.
- **Retenção** por categoria em `RetentionPolicy`, executada pelo worker
  diariamente às 03:00 (America/Sao_Paulo).
- **Descarte** registrado em `AuditLog` com contagem de registros afetados.

## 3. Direitos do titular (art. 18)

| Direito | Fluxo | Prazo |
|---|---|---|
| Acesso | `GET /privacy/requests` + visualização | 15 dias |
| Exportação | `POST /privacy/exports` → worker gera pacote → link 7 dias | 15 dias |
| Correção | DSAR de correção + edição auditada | 15 dias |
| Exclusão | Exige verificação de identidade reforçada | 15 dias |
| Anonimização / bloqueio | Mantém integridade referencial | 15 dias |
| Revogação de consentimento | Efeito imediato + registro versionado | imediato |
| Informações de compartilhamento | Relatório de operadores | 15 dias |
| Revisão de decisão automatizada | Canal humano (art. 20) | 15 dias |

## 4. Segurança da informação

| Requisito | Controle |
|---|---|
| Senhas | Argon2id (19 MiB, t=2, p=1) + pepper no Key Vault |
| Comunicação | TLS 1.3 obrigatório, HSTS, CSP |
| Banco | Criptografia em repouso (AES-256) + `requireInfrastructureEncryption` |
| Autorização | RBAC hierárquico por escopo + RLS |
| Autenticação | JWT curto (15m) + refresh rotativo com detecção de reuso |
| Sessões | Revogáveis, listadas por dispositivo, expiração absoluta |
| APIs | Rate limit por IP e por tenant |
| Arquivos | Container privado + SAS de curta duração |
| Auditoria | `AuditLog` append-only com trigger que bloqueia UPDATE/DELETE |
| Segredos | Azure Key Vault via Managed Identity (sem credenciais no app) |
| Backup | PITR 35 dias + export semanal WORM + teste trimestral |
| Monitoramento | Regra Sentinel de força bruta + alerta ao DPO |

## 5. Incidentes (Resolução CD/ANPD nº 15/2024)

1. **Registro** — protocolo `INC-AAAA-NNNN`, gravidade, data/hora de ocorrência e detecção.
2. **Prazo calculado automaticamente** — 3 dias úteis a partir da detecção,
   ignorando fins de semana; exibido no painel com contagem regressiva.
3. **Contenção e investigação** — linha do tempo imutável com autor e timestamp.
4. **Comunicação** — registro de `anpdNotifiedAt` e `subjectsNotifiedAt`.
5. **Pós-incidente** — post-mortem e ações corretivas com responsável e prazo.

## 6. Papéis

| Cenário | Controlador | Operador |
|---|---|---|
| Dados dos colaboradores do cliente | Cliente | TaskFlow |
| Cadastro e faturamento da conta | TaskFlow | — |
| Telemetria de produto | TaskFlow (legítimo interesse) | — |

A qualificação decorre da operação real, não do rótulo contratual.

## 7. Governança

- Política de Privacidade versionada e publicada.
- Termos de Uso.
- Política de Retenção (na plataforma, por categoria).
- RoPA completo no módulo de inventário.
- Política de Segurança e Plano de Incidentes.
- Gestão de fornecedores com cláusulas de proteção de dados.
- RIPD para operações de alto risco (em elaboração — pendência rastreada).
- DPO: `dpo@taskflow.com.br`.
