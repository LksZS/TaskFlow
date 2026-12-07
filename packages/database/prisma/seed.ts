/**
 * Seed de demonstração — recria o workspace Nexa Digital.
 *
 *   pnpm --filter @taskflow/database seed
 *
 * Requer DATABASE_URL apontando para PostgreSQL com o schema migrado.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SPACES = [
  { name: "Produto", slug: "produto", color: "#3b66f6", description: "Discovery, roadmap e delivery do produto" },
  { name: "Engenharia", slug: "engenharia", color: "#22c58a", description: "Plataforma, infraestrutura e qualidade" },
  { name: "Design", slug: "design", color: "#c084fc", description: "Design system, UX research e branding" },
  { name: "Marketing", slug: "marketing", color: "#fb923c", description: "Growth, conteúdo e campanhas" },
  { name: "Operações", slug: "operacoes", color: "#38bdf8", description: "Privacidade, financeiro e processos", isPrivate: true },
];

const PEOPLE = [
  { name: "Marina Duarte", email: "marina@nexadigital.com.br", title: "Head de Produto", role: "OWNER" },
  { name: "Rafael Nogueira", email: "rafael@nexadigital.com.br", title: "Tech Lead", role: "ADMIN" },
  { name: "Camila Azevedo", email: "camila@nexadigital.com.br", title: "Gerente de Projetos", role: "MANAGER" },
  { name: "Bruno Sales", email: "bruno@nexadigital.com.br", title: "Engenheiro de Software Sênior", role: "MEMBER" },
  { name: "Lívia Prado", email: "livia@nexadigital.com.br", title: "Product Designer", role: "MEMBER" },
  { name: "Helena Castro", email: "helena@nexadigital.com.br", title: "Analista de Privacidade & DPO", role: "ADMIN" },
];

const DOSSIER = [
  {
    activity: "Gestão de conta e autenticação",
    purpose: "Criar e autenticar contas, aplicar MFA e proteger sessões.",
    legalBasis: "CONTRACT",
    dataCategories: ["Identificação", "Autenticação", "Técnico"],
    subjects: ["Colaboradores do cliente"],
    recipients: ["Microsoft Azure"],
    retentionPeriod: "Conta + 6 meses",
    securityMeasures: ["Argon2id", "MFA", "TLS 1.3"],
    controller: "CLIENT",
    internationalTransfer: false,
  },
  {
    activity: "Gestão de tarefas e projetos",
    purpose: "Organizar trabalho, atribuições e prazos.",
    legalBasis: "CONTRACT",
    dataCategories: ["Organizacional", "Operacional", "Comunicação"],
    subjects: ["Colaboradores do cliente"],
    recipients: ["Microsoft Azure"],
    retentionPeriod: "Contrato + 5 anos",
    securityMeasures: ["RBAC", "RLS", "AES-256"],
    controller: "CLIENT",
    internationalTransfer: false,
  },
];

const RETENTION = [
  { dataCategory: "audit_logs", retentionDays: 180, action: "ANONYMIZE", legalBasis: "Segurança (art. 7º, VIII)" },
  { dataCategory: "sessions", retentionDays: 30, action: "DELETE", legalBasis: "Segurança" },
  { dataCategory: "exports", retentionDays: 7, action: "DELETE", legalBasis: "Necessidade" },
  { dataCategory: "notifications", retentionDays: 90, action: "DELETE", legalBasis: "Necessidade" },
];

async function main() {
  console.log("▸ limpando dados de demonstração…");
  await prisma.auditLog.deleteMany();
  await prisma.outboxEvent.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.taskLabel.deleteMany();
  await prisma.task.deleteMany();
  await prisma.taskList.deleteMany();
  await prisma.project.deleteMany();
  await prisma.space.deleteMany();
  await prisma.consentRecord.deleteMany();
  await prisma.privacyRequest.deleteMany();
  await prisma.dataProcessingRecord.deleteMany();
  await prisma.retentionPolicy.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.user.deleteMany();
  await prisma.workspace.deleteMany();

  console.log("▸ workspace + membros…");
  const workspace = await prisma.workspace.create({
    data: { name: "Nexa Digital", slug: "nexa-digital", plan: "BUSINESS", region: "brazilsouth", dataResidency: "BR" },
  });

  const users = [];
  for (const person of PEOPLE) {
    const user = await prisma.user.create({
      data: {
        name: person.name,
        email: person.email,
        title: person.title,
        passwordHash: "seeded$argon2id$placeholder",
        emailVerified: new Date(),
        mfaEnabled: person.role === "OWNER" || person.role === "ADMIN",
        memberships: {
          create: { workspaceId: workspace.id, baseRole: person.role, status: "ACTIVE", joinedAt: new Date() },
        },
      },
    });
    users.push(user);
  }

  console.log("▸ espaços e projetos…");
  const spaces = [];
  for (const space of SPACES) {
    spaces.push(await prisma.space.create({ data: { ...space, workspaceId: workspace.id } }));
  }

  const atlas = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      spaceId: spaces[0].id,
      name: "Atlas — Novo Portal do Cliente",
      slug: "atlas",
      description: "Redesenho da área logada com foco em autoatendimento.",
      status: "ACTIVE",
      health: "ON_TRACK",
      startDate: new Date("2026-10-06"),
      dueDate: new Date("2026-12-31"),
      lists: { create: [{ name: "Sprint 24" }, { name: "Backlog" }] },
    },
    include: { lists: true },
  });

  const privacy = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      spaceId: spaces[4].id,
      name: "Programa LGPD 2026",
      slug: "lgpd-2026",
      description: "Adequação contínua: DSARs, inventário, retenção e incidentes.",
      status: "ACTIVE",
      health: "AT_RISK",
      isPrivate: true,
      lists: { create: { name: "Operação" } },
    },
    include: { lists: true },
  });

  console.log("▸ tarefas…");
  const taskSeeds = [
    { project: atlas, list: 0, key: "ATL-142", title: "Implementar autenticação SSO com Azure Entra ID", status: "in_progress", priority: "urgent", assignees: [1, 3], due: 2 },
    { project: atlas, list: 0, key: "ATL-138", title: "Redesenhar dashboard de autoatendimento", status: "review", priority: "high", assignees: [4, 2], due: 1 },
    { project: atlas, list: 1, key: "ATL-149", title: "Otimizar consultas N+1 na listagem de tarefas", status: "in_progress", priority: "high", assignees: [3], due: 0 },
    { project: privacy, list: 0, key: "LGPD-21", title: "Responder DSAR de exportação — DSAR-2026-0042", status: "in_progress", priority: "urgent", assignees: [5], due: 0 },
    { project: privacy, list: 0, key: "LGPD-23", title: "Anonimização de logs técnicos após 180 dias", status: "todo", priority: "high", assignees: [1], due: 9 },
  ];

  for (const seed of taskSeeds) {
    await prisma.task.create({
      data: {
        workspaceId: workspace.id,
        projectId: seed.project.id,
        listId: seed.project.lists[seed.list].id,
        key: seed.key,
        title: seed.title,
        status: seed.status,
        priority: seed.priority,
        dueDate: new Date(Date.now() + seed.due * 86_400_000),
        createdById: users[0].id,
        assignees: { create: seed.assignees.map((idx) => ({ userId: users[idx].id })) },
      },
    });
  }

  console.log("▸ governança de privacidade…");
  for (const record of DOSSIER) {
    await prisma.dataProcessingRecord.create({ data: { ...record, workspaceId: workspace.id } });
  }
  for (const policy of RETENTION) {
    await prisma.retentionPolicy.create({ data: { ...policy, workspaceId: workspace.id } });
  }
  await prisma.consentRecord.create({
    data: {
      userId: users[0].id,
      workspaceId: workspace.id,
      purpose: "terms_and_privacy",
      legalBasis: "CONTRACT",
      version: "v3.2",
      granted: true,
      grantedAt: new Date(),
    },
  });

  console.log("✓ seed concluído:", { workspace: workspace.slug, users: users.length, spaces: spaces.length });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
