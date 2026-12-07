/**
 * Regra crítica de conformidade: prazo de notificação de incidentes
 * = 3 dias úteis (Resolução CD/ANPD nº 15/2024).
 */
function addBusinessDays(from: Date, days: number): Date {
  const date = new Date(from);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const dow = date.getDay();
    if (dow !== 0 && dow !== 6) added += 1;
  }
  return date;
}

describe("Prazo de notificação de incidente (ANPD)", () => {
  it("detecção na segunda-feira → prazo na quinta-feira", () => {
    const monday = new Date("2026-12-07T10:00:00.000Z"); // segunda
    expect(addBusinessDays(monday, 3).toISOString().slice(0, 10)).toBe("2026-12-10"); // quinta
  });

  it("detecção na quinta-feira pula o fim de semana", () => {
    const thursday = new Date("2026-12-10T23:00:00.000Z"); // quinta
    const deadline = addBusinessDays(thursday, 3);
    expect(deadline.toISOString().slice(0, 10)).toBe("2026-12-15"); // terça
    expect([0, 6]).not.toContain(deadline.getDay());
  });

  it("detecção no sábado começa a contar na segunda", () => {
    const saturday = new Date("2026-12-12T08:00:00.000Z");
    const deadline = addBusinessDays(saturday, 3);
    expect(deadline.toISOString().slice(0, 10)).toBe("2026-12-16"); // quarta
  });

  it("nunca cai em sábado ou domingo", () => {
    for (let offset = 0; offset < 14; offset++) {
      const start = new Date(Date.now() + offset * 86_400_000);
      expect([0, 6]).not.toContain(addBusinessDays(start, 3).getDay());
    }
  });
});
