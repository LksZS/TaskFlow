import type { TaskPriority, TaskStatus } from "@taskflow/shared";
export type { TaskPriority, TaskStatus };

export type MemberRole = "OWNER" | "ADMIN" | "MANAGER" | "MEMBER" | "GUEST";

export interface Member {
  id: string;
  name: string;
  email: string;
  title: string;
  role: MemberRole;
  status: "ACTIVE" | "INVITED" | "SUSPENDED";
  spaceIds: string[];
  joinedAt: string;
  lastActiveAt: string;
  timezone: string;
  mfaEnabled: boolean;
}

export interface Space {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isPrivate: boolean;
  memberCount: number;
}

export interface Project {
  id: string;
  spaceId: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  status: "PLANNING" | "ACTIVE" | "PAUSED" | "COMPLETED";
  health: "ON_TRACK" | "AT_RISK" | "OFF_TRACK";
  startDate: string;
  dueDate: string;
  isPrivate: boolean;
}

export interface TaskList {
  id: string;
  projectId: string;
  name: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Comment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  key: string;
  title: string;
  description: string;
  projectId: string;
  listId: string;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  assigneeIds: string[];
  labelIds: string[];
  dueDate: string | null;
  startDate: string | null;
  estimateHours: number | null;
  loggedHours: number;
  subtasks: Subtask[];
  comments: Comment[];
  watcherIds: string[];
  dependsOn: string[];
  recurrence: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";
  createdAt: string;
  completedAt: string | null;
}

export interface ActivityEntry {
  id: string;
  actorId: string;
  action: string;
  target: string;
  taskId?: string;
  kind: "create" | "update" | "comment" | "assign" | "complete" | "privacy" | "security" | "member" | "upload";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: "TASK_ASSIGNED" | "MENTION" | "COMMENT" | "DUE_SOON" | "PRIVACY" | "SYSTEM" | "SECURITY";
  title: string;
  body: string;
  actorId?: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface PrivacyRequest {
  id: string;
  protocol: string;
  memberId: string;
  right:
    | "ACCESS"
    | "EXPORT"
    | "CORRECTION"
    | "DELETION"
    | "ANONYMIZATION"
    | "CONSENT_REVOKE"
    | "SHARING_INFO"
    | "AUTOMATED_REVIEW";
  status: "RECEIVED" | "IDENTITY_CHECK" | "IN_PROGRESS" | "AWAITING_USER" | "COMPLETED" | "REJECTED";
  details: string;
  scope: "ACCOUNT" | "WORKSPACE";
  requestedAt: string;
  slaDeadline: string;
  completedAt: string | null;
  resolution?: string;
}

export interface ConsentItem {
  id: string;
  purpose: string;
  description: string;
  legalBasis: string;
  granted: boolean;
  required: boolean;
  version: string;
  updatedAt: string;
}

export interface ProcessingRecord {
  id: string;
  activity: string;
  purpose: string;
  legalBasis: string;
  dataCategories: string[];
  subjects: string[];
  recipients: string[];
  retention: string;
  controller: "CLIENT" | "TASKFLOW";
  internationalTransfer: boolean;
  status: "ACTIVE" | "UNDER_REVIEW";
}

export interface RetentionPolicy {
  id: string;
  category: string;
  retentionDays: number;
  action: "DELETE" | "ANONYMIZE" | "ARCHIVE";
  legalBasis: string;
  enabled: boolean;
  lastRunAt: string;
}

export interface Incident {
  id: string;
  protocol: string;
  title: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "CONTAINED" | "ERADICATED" | "CLOSED";
  occurredAt: string;
  detectedAt: string;
  deadline: string;
  anpdNotified: boolean;
  affectedSubjects: number;
  affectedData: string[];
  timeline: { id: string; type: string; note: string; at: string }[];
}

export interface AuditEntry {
  id: string;
  actorName: string;
  action: string;
  entity: string;
  ip: string;
  at: string;
  result: "SUCCESS" | "DENIED";
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  runs: number;
}

export interface CustomField {
  id: string;
  name: string;
  type: "TEXT" | "NUMBER" | "SELECT" | "DATE" | "CHECKBOX";
  options?: string[];
}

export interface WorkspaceState {
  id: string;
  name: string;
  slug: string;
  plan: "FREE" | "TEAM" | "BUSINESS" | "ENTERPRISE";
  seats: number;
  storageUsedGb: number;
  storageLimitGb: number;
  dataResidency: string;
  region: string;
}

export interface Session {
  id: string;
  device: string;
  browser: string;
  location: string;
  ip: string;
  current: boolean;
  lastSeenAt: string;
}
