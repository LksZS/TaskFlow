/** Constantes de marca compartilhadas entre web, e-mails e documentos. */
export const brand = {
  name: "TaskFlow",
  tagline: "Trabalhe melhor. Construa junto.",
  primary: "#3b66f6",
  mint: "#22c58a",
  dpoEmail: "dpo@taskflow.com.br",
  securityEmail: "security@taskflow.com.br",
  privacyPolicyVersion: "v3.2",
} as const;

/** Breakpoints alinhados ao design system. */
export const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1400 } as const;
