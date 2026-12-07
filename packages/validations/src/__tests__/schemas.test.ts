import { describe, expect, it } from "vitest";
import { passwordSchema, privacyRequestSchema, signUpSchema, taskSchema } from "../index";

describe("validações Zod", () => {
  it("rejeita senha fraca", () => {
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
    expect(passwordSchema.safeParse("TaskFlow@2026").success).toBe(true);
  });

  it("exige aceite dos termos (base legal contratual)", () => {
    const result = signUpSchema.safeParse({
      name: "Marina",
      email: "marina@nexadigital.com.br",
      password: "TaskFlow@2026",
      acceptedTerms: false,
    });
    expect(result.success).toBe(false);
  });

  it("normaliza e-mail para minúsculas", () => {
    const parsed = signUpSchema.parse({
      name: "Marina",
      email: "MARINA@NexaDigital.com.BR",
      password: "TaskFlow@2026",
      acceptedTerms: true,
    });
    expect(parsed.email).toBe("marina@nexadigital.com.br");
  });

  it("aplica defaults de tarefa", () => {
    const parsed = taskSchema.parse({ title: "Nova tarefa", listId: "lst_1" });
    expect(parsed.status).toBe("todo");
    expect(parsed.priority).toBe("none");
    expect(parsed.assigneeIds).toEqual([]);
  });

  it("rejeita direito de titular inexistente", () => {
    expect(privacyRequestSchema.safeParse({ right: "QUALQUER", details: "descrição suficientemente longa" }).success).toBe(false);
    expect(privacyRequestSchema.safeParse({ right: "EXPORT", details: "descrição suficientemente longa" }).success).toBe(true);
  });
});
