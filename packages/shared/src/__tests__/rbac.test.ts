import { describe, expect, it } from "vitest";
import { can, ROLE_PERMISSIONS, PERMISSIONS } from "../workspace";

describe("RBAC — can()", () => {
  it("OWNER tem todas as permissões", () => {
    for (const permission of PERMISSIONS) {
      expect(can("OWNER", permission)).toBe(true);
    }
  });

  it("MEMBER não pode remover membros nem ver auditoria", () => {
    expect(can("MEMBER", "member:remove")).toBe(false);
    expect(can("MEMBER", "audit:view")).toBe(false);
    expect(can("MEMBER", "task:create")).toBe(true);
  });

  it("GUEST só comenta", () => {
    expect(can("GUEST", "comment:create")).toBe(true);
    expect(can("GUEST", "task:create")).toBe(false);
    expect(can("GUEST", "report:view")).toBe(false);
  });

  it("ADMIN não gerencia faturamento", () => {
    expect(can("ADMIN", "workspace:billing")).toBe(false);
    expect(can("ADMIN", "workspace:manage")).toBe(false);
  });

  it("MANAGER cria projetos mas não remove workspace", () => {
    expect(can("MANAGER", "project:create")).toBe(true);
    expect(can("MANAGER", "space:delete")).toBe(false);
  });

  it("todos os papéis têm entrada no mapa (sem furos de configuração)", () => {
    expect(Object.keys(ROLE_PERMISSIONS).sort()).toEqual(["ADMIN", "GUEST", "MANAGER", "MEMBER", "OWNER"]);
  });
});

describe("RBAC — permissões de estrutura e membros", () => {
  it("somente OWNER e ADMIN gerenciam acesso a espaços privados", () => {
    expect(can("OWNER", "space:manage_members")).toBe(true);
    expect(can("ADMIN", "space:manage_members")).toBe(true);
    expect(can("MANAGER", "space:manage_members")).toBe(false);
    expect(can("MEMBER", "space:manage_members")).toBe(false);
  });

  it("todos os papéis podem listar membros (leitura é baseline)", () => {
    for (const role of ["OWNER", "ADMIN", "MANAGER", "MEMBER", "GUEST"] as const) {
      expect(can(role, "member:view")).toBe(true);
    }
  });

  it("GUEST não cria espaços nem convida", () => {
    expect(can("GUEST", "space:create")).toBe(false);
    expect(can("GUEST", "member:invite")).toBe(false);
  });

  it("apenas OWNER lê auditoria além de ADMIN", () => {
    expect(can("ADMIN", "audit:view")).toBe(true);
    expect(can("MANAGER", "audit:view")).toBe(false);
  });

  it("permissão desconhecida nunca é concedida", () => {
    // @ts-expect-error — garantia de runtime contra strings arbitrárias
    expect(can("ADMIN", "root:everything")).toBe(false);
  });
});
