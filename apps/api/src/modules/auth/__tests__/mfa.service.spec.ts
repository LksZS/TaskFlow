import { MfaService } from "../mfa.service";

describe("MfaService (TOTP RFC 6238)", () => {
  const service = new MfaService();

  it("gera segredo base32 válido", () => {
    const secret = service.generateSecret();
    expect(secret).toMatch(/^[A-Z2-7]{16,}$/);
    expect(service.generateSecret()).not.toBe(secret);
  });

  it("valida um código gerado no mesmo passo de tempo", () => {
    const secret = service.generateSecret();
    const code = (service as unknown as { totp(s: string, c: number): string }).totp(secret, Math.floor(Date.now() / 30_000));
    expect(service.verify(secret, code)).toBe(true);
  });

  it("rejeita código de outro passo fora da janela", () => {
    const secret = service.generateSecret();
    const oldCode = (service as unknown as { totp(s: string, c: number): string }).totp(
      secret,
      Math.floor(Date.now() / 30_000) - 10,
    );
    expect(service.verify(secret, oldCode)).toBe(false);
  });

  it("rejeita código inválido", () => {
    expect(service.verify(service.generateSecret(), "000000")).toBe(false);
  });
});
