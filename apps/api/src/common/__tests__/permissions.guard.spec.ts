import { ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PermissionsGuard } from "../guards/permissions.guard";
import type { ExecutionContext } from "@nestjs/common";

function contextWith(user?: { sub: string; role?: string }): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe("PermissionsGuard (RBAC hierárquico)", () => {
  it("libera quando não há permissão exigida", () => {
    const reflector = { getAllAndOverride: () => undefined } as unknown as Reflector;
    expect(new PermissionsGuard(reflector).canActivate(contextWith({ sub: "u1", role: "MEMBER" }))).toBe(true);
  });

  it("bloqueia MEMBER em permissão administrativa", () => {
    const reflector = { getAllAndOverride: () => "member:remove" } as unknown as Reflector;
    expect(() => new PermissionsGuard(reflector).canActivate(contextWith({ sub: "u1", role: "MEMBER" }))).toThrow(ForbiddenException);
  });

  it("permite ADMIN convidar membros", () => {
    const reflector = { getAllAndOverride: () => "member:invite" } as unknown as Reflector;
    expect(new PermissionsGuard(reflector).canActivate(contextWith({ sub: "u1", role: "ADMIN" }))).toBe(true);
  });

  it("bloqueia quando não há papel (sem vínculo com workspace)", () => {
    const reflector = { getAllAndOverride: () => "task:create" } as unknown as Reflector;
    expect(() => new PermissionsGuard(reflector).canActivate(contextWith({ sub: "u1" }))).toThrow(ForbiddenException);
  });

  it("GUEST nunca recebe permissão de escrita em tarefas", () => {
    const reflector = { getAllAndOverride: () => "task:update" } as unknown as Reflector;
    expect(() => new PermissionsGuard(reflector).canActivate(contextWith({ sub: "u1", role: "GUEST" }))).toThrow(ForbiddenException);
  });
});
