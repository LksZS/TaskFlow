import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES, DATA_SUBJECT_RIGHTS } from "@taskflow/shared";

export const emailSchema = z.string().trim().toLowerCase().email("Informe um e-mail válido");

export const passwordSchema = z
  .string()
  .min(10, "A senha deve ter ao menos 10 caracteres")
  .regex(/[A-Z]/, "Inclua ao menos uma letra maiúscula")
  .regex(/[a-z]/, "Inclua ao menos uma letra minúscula")
  .regex(/[0-9]/, "Inclua ao menos um número")
  .regex(/[^A-Za-z0-9]/, "Inclua ao menos um símbolo");

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome"),
  email: emailSchema,
  password: passwordSchema,
  workspaceName: z.string().trim().min(2).max(80).optional(),
  acceptedTerms: z.literal(true, { errorMap: () => ({ message: "É preciso aceitar os Termos e a Política de Privacidade" }) }),
  marketingConsent: z.boolean().default(false),
});
export type SignUpInput = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha"),
  mfaCode: z.string().length(6).optional(),
});

export const inviteMemberSchema = z.object({
  email: emailSchema,
  role: z.enum(["ADMIN", "MANAGER", "MEMBER", "GUEST"]),
  spaceIds: z.array(z.string().cuid()).default([]),
  message: z.string().max(500).optional(),
});

export const taskSchema = z.object({
  title: z.string().trim().min(2, "Título muito curto").max(180),
  description: z.string().max(10_000).optional(),
  status: z.enum(TASK_STATUSES).default("todo"),
  priority: z.enum(TASK_PRIORITIES).default("none"),
  listId: z.string().min(1),
  assigneeIds: z.array(z.string()).default([]),
  dueDate: z.coerce.date().nullish(),
  startDate: z.coerce.date().nullish(),
  estimateMinutes: z.number().int().positive().max(10_000).nullish(),
  labelIds: z.array(z.string()).default([]),
  parentId: z.string().nullish(),
  recurrence: z.enum(["NONE", "DAILY", "WEEKLY", "MONTHLY"]).default("NONE"),
});
export type TaskInput = z.infer<typeof taskSchema>;

export const commentSchema = z.object({
  body: z.string().trim().min(1).max(5_000),
  mentions: z.array(z.string()).default([]),
});

export const privacyRequestSchema = z.object({
  right: z.enum(DATA_SUBJECT_RIGHTS.map((r) => r.key) as [string, ...string[]]),
  details: z.string().trim().min(10, "Descreva sua solicitação").max(2_000),
  scope: z.enum(["ACCOUNT", "WORKSPACE"]).default("ACCOUNT"),
});

export const incidentSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(5_000),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  occurredAt: z.coerce.date(),
  detectedAt: z.coerce.date(),
  affectedDataCategories: z.array(z.string()).default([]),
  affectedSubjectCount: z.number().int().nonnegative().default(0),
});
