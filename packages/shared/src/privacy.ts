/** Direitos do titular — LGPD art. 18 */
export const DATA_SUBJECT_RIGHTS = [
  { key: "ACCESS", label: "Acesso aos dados", article: "art. 18, I e II" },
  { key: "EXPORT", label: "Portabilidade / exportação", article: "art. 18, V" },
  { key: "CORRECTION", label: "Correção de informações", article: "art. 18, III" },
  { key: "DELETION", label: "Exclusão de dados", article: "art. 18, VI" },
  { key: "ANONYMIZATION", label: "Bloqueio e anonimização", article: "art. 18, IV" },
  { key: "CONSENT_REVOKE", label: "Revogação de consentimento", article: "art. 18, IX" },
  { key: "SHARING_INFO", label: "Informações sobre compartilhamento", article: "art. 18, VII" },
  { key: "AUTOMATED_REVIEW", label: "Revisão de decisões automatizadas", article: "art. 20" },
] as const;
export type DataSubjectRight = (typeof DATA_SUBJECT_RIGHTS)[number]["key"];

export const PRIVACY_REQUEST_STATUS = [
  "RECEIVED",
  "IDENTITY_CHECK",
  "IN_PROGRESS",
  "AWAITING_USER",
  "COMPLETED",
  "REJECTED",
] as const;
export type PrivacyRequestStatus = (typeof PRIVACY_REQUEST_STATUS)[number];

/** Resolução CD/ANPD nº 15/2024 — comunicação em até 3 dias úteis */
export const INCIDENT_NOTIFICATION_DEADLINE_BUSINESS_DAYS = 3;

export const INCIDENT_SEVERITY = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type IncidentSeverity = (typeof INCIDENT_SEVERITY)[number];

export const LGPD_PRINCIPLES = [
  { key: "finalidade", label: "Finalidade", description: "Tratamento para propósitos legítimos, específicos e informados." },
  { key: "adequacao", label: "Adequação", description: "Compatibilidade do tratamento com as finalidades informadas." },
  { key: "necessidade", label: "Necessidade", description: "Mínimo necessário para a finalidade — data minimization." },
  { key: "livre_acesso", label: "Livre acesso", description: "Consulta facilitada e gratuita sobre o tratamento." },
  { key: "qualidade", label: "Qualidade dos dados", description: "Exatidão, clareza, relevância e atualização." },
  { key: "transparencia", label: "Transparência", description: "Informações claras sobre o tratamento." },
  { key: "seguranca", label: "Segurança", description: "Medidas técnicas e administrativas de proteção." },
  { key: "prevencao", label: "Prevenção", description: "Evitar incidentes e danos aos titulares." },
  { key: "nao_discriminacao", label: "Não discriminação", description: "Veda usos discriminatórios e ilícitos." },
  { key: "prestacao_contas", label: "Prestação de contas", description: "Demonstração de conformidade e eficácia." },
] as const;

export const LEGAL_BASES = [
  { key: "CONSENT", label: "Consentimento", article: "art. 7, I" },
  { key: "CONTRACT", label: "Execução de contrato", article: "art. 7, V" },
  { key: "LEGAL_OBLIGATION", label: "Obrigação legal", article: "art. 7, II" },
  { key: "LEGITIMATE_INTEREST", label: "Legítimo interesse", article: "art. 7, IX" },
  { key: "SECURITY", label: "Proteção e segurança", article: "art. 7, VIII" },
] as const;
