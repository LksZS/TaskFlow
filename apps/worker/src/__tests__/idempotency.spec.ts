/**
 * O worker é at-least-once (garantia do broker). Toda entrega precisa ser
 * deduplicada por messageId antes de gerar efeitos colaterais.
 *
 * Contrato: `seen(messageId)` → true quando a mensagem JÁ foi processada.
 */
import { Cache } from "../infrastructure";

describe("idempotência de consumo (at-least-once → exactly-once effect)", () => {
  it("primeira entrega processa, segunda é descartada", async () => {
    const cache = new Cache();
    expect(await cache.seen("m-1")).toBe(false);
    expect(await cache.seen("m-1")).toBe(true);
  });

  it("mensagens distintas não colidem", async () => {
    const cache = new Cache();
    const results = await Promise.all([cache.seen("a"), cache.seen("b"), cache.seen("c")]);
    expect(results).toEqual([false, false, false]);
  });

  it("concorrência sobre a mesma mensagem aceita apenas uma entrega", async () => {
    const cache = new Cache();
    const results = await Promise.all(Array.from({ length: 10 }, () => cache.seen("race")));
    expect(results.filter((alreadySeen) => !alreadySeen)).toHaveLength(1);
  });

  it("entregas repetidas após o processamento são idempotentes", async () => {
    const cache = new Cache();
    await cache.seen("retry");
    for (let i = 0; i < 5; i++) expect(await cache.seen("retry")).toBe(true);
  });
});
