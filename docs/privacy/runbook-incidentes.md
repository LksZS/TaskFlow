# Runbook — Resposta a incidentes de segurança

Escopo: incidentes com dados pessoais tratados pelo TaskFlow.
SLA legal: **comunicação à ANPD e aos titulares em até 3 dias úteis**
(Resolução CD/ANPD nº 15/2024), quando houver risco ou dano relevante.

## Papéis

| Papel | Responsável | Contato |
|---|---|---|
| Coordenador de incidente | Head de Segurança | security@taskflow.com.br |
| DPO | Helena Castro | dpo@taskflow.com.br |
| Jurídico | Assessoria externa | juridico@taskflow.com.br |
| Comunicação | Marketing lead | imprensa@taskflow.com.br |

## Fluxo (T+0 → T+3 dias úteis)

| Etapa | Janela | Ações |
|---|---|---|
| **Detecção** | T+0 | Alerta automático (Sentinel) ou reporte. Registrar `SecurityIncident` com data/hora de ocorrência e detecção. |
| **Triagem** | T+4h | Classificar gravidade (LOW → CRITICAL). Definir se há dados pessoais e titulares afetados. |
| **Contenção** | T+8h | Revogar credenciais, isolar serviços, rotacionar segredos no Key Vault. Registrar na timeline. |
| **Avaliação de risco** | T+24h | Documentar categorias de dados, volume de titulares e probabilidade de dano. |
| **Decisão de notificação** | T+48h | Se risco relevante → notificar ANPD (formulário oficial) e titulares. |
| **Comunicação** | **T+3 dias úteis** | Registrar `anpdNotifiedAt` e `subjectsNotifiedAt` no sistema. |
| **Erradicação** | T+7d | Corrigir causa raiz, validar, monitorar. |
| **Pós-incidente** | T+15d | Post-mortem público interno, ações corretivas com responsável e prazo. |

## Comunicação ao titular

Modelo mínimo:

```
Assunto: Comunicação de incidente de segurança — [protocolo]

Prezado(a) [nome],

Identificamos em [data] um incidente que pode ter afetado [categoria de dados].
O que aconteceu: [descrição breve].
O que fizemos: [medidas de contenção].
O que você pode fazer: [recomendações].
Canal de dúvidas: dpo@taskflow.com.br · Protocolo [INC-AAAA-NNNN].
```

## Evidências a preservar

- Logs de acesso imutáveis (export para storage WORM).
- Timeline do incidente no sistema.
- Comunicações trocadas e comprovantes de envio.
- Ata de decisão sobre notificação (quem decidiu, quando, com base em quê).

## Testes

Simulação tabletop trimestral, com registro em
`SecurityIncident` de severidade LOW marcado como exercício (sem notificação).
