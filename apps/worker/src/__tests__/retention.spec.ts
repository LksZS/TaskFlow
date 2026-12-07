/** Regras de retenção: prazos e ações por categoria (LGPD art. 15–16). */
const ALLOWED_ACTIONS = new Set(["DELETE", "ANONYMIZE", "ARCHIVE"]);

interface Policy {
  dataCategory: string;
  retentionDays: number;
  action: string;
}

function isDue(policy: Policy, recordAgeDays: number) {
  return recordAgeDays > policy.retentionDays;
}

const policies: Policy[] = [
  { dataCategory: "sessions", retentionDays: 30, action: "DELETE" },
  { dataCategory: "audit_logs", retentionDays: 180, action: "ANONYMIZE" },
  { dataCategory: "exports", retentionDays: 7, action: "DELETE" },
  { dataCategory: "notifications", retentionDays: 90, action: "DELETE" },
];

describe("políticas de retenção", () => {
  it("nenhuma política tem prazo indefinido", () => {
    for (const p of policies) expect(p.retentionDays).toBeGreaterThan(0);
  });

  it("apenas ações suportadas", () => {
    for (const p of policies) expect(ALLOWED_ACTIONS.has(p.action)).toBe(true);
  });

  it("exportações expiram em 7 dias", () => {
    const exports = policies.find((p) => p.dataCategory === "exports")!;
    expect(isDue(exports, 6)).toBe(false);
    expect(isDue(exports, 8)).toBe(true);
  });

  it("logs técnicos são anonimizados, nunca apenas apagados", () => {
    const logs = policies.find((p) => p.dataCategory === "audit_logs")!;
    expect(logs.action).toBe("ANONYMIZE");
    expect(isDue(logs, 181)).toBe(true);
    expect(isDue(logs, 179)).toBe(false);
  });

  it("auditoria é preservada por mais tempo que sessões", () => {
    const audit = policies.find((p) => p.dataCategory === "audit_logs")!;
    const sessions = policies.find((p) => p.dataCategory === "sessions")!;
    expect(audit.retentionDays).toBeGreaterThan(sessions.retentionDays);
  });
});
