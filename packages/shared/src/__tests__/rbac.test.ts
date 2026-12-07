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
