export const WORKSPACE_ROLES = ["OWNER", "ADMIN", "MANAGER", "MEMBER", "GUEST"] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

/**
 * RBAC hierárquico: workspace → space → project.
 * Toda permissão é concedida por papel efetivo no escopo consultado.
 */
export const PERMISSIONS = [
  "workspace:manage",
  "workspace:billing",
  "member:invite",
  "member:remove",
  "member:view",
  "role:assign",
  "space:create",
  "space:update",
  "space:delete",
  "space:manage_members",
  "project:create",
  "project:update",
  "project:delete",
  "list:create",
  "task:create",
  "task:update",
  "task:delete",
  "task:assign",
  "comment:create",
  "comment:moderate",
  "attachment:upload",
  "report:view",
  "audit:view",
  "privacy:manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<WorkspaceRole, Permission[] | "*"> = {
  OWNER: "*",
  ADMIN: [
    "member:invite",
    "member:remove",
    "member:view",
    "role:assign",
    "space:create",
    "space:update",
    "space:delete",
    "space:manage_members",
    "project:create",
    "project:update",
    "project:delete",
    "list:create",
    "task:create",
    "task:update",
    "task:delete",
    "task:assign",
    "comment:create",
    "comment:moderate",
    "attachment:upload",
    "report:view",
    "audit:view",
  ],
  MANAGER: [
    "member:view",
    "project:create",
    "project:update",
    "list:create",
    "task:create",
    "task:update",
    "task:assign",
    "comment:create",
    "attachment:upload",
    "report:view",
  ],
  MEMBER: ["member:view", "task:create", "task:update", "comment:create", "attachment:upload"],
  GUEST: ["member:view", "comment:create"],
};

export function can(role: WorkspaceRole, permission: Permission): boolean {
  const granted = ROLE_PERMISSIONS[role];
  return granted === "*" || granted.includes(permission);
}

export const PLAN_META = {
  FREE: { label: "Free", seats: 5, storageGb: 2 },
  TEAM: { label: "Team", seats: 25, storageGb: 100 },
  BUSINESS: { label: "Business", seats: 200, storageGb: 1000 },
  ENTERPRISE: { label: "Enterprise", seats: Infinity, storageGb: Infinity },
} as const;
export type PlanTier = keyof typeof PLAN_META;
