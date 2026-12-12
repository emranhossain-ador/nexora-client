import type { VariantProps } from "class-variance-authority"

import type { badgeVariants } from "@/components/ui/badge"
import type {
  ClientStatus,
  InvoiceStatus,
  InvitationStatus,
  MemberRole,
  NotificationType,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
  UserStatus,
} from "@/types/domain"

type Tone = { label: string; variant: NonNullable<VariantProps<typeof badgeVariants>["variant"]> }

export const projectStatusTone: Record<ProjectStatus, Tone> = {
  planning: { label: "Planning", variant: "secondary" },
  active: { label: "Active", variant: "default" },
  on_hold: { label: "On hold", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "danger" },
}

export const taskStatusTone: Record<TaskStatus, Tone> = {
  todo: { label: "To do", variant: "secondary" },
  in_progress: { label: "In progress", variant: "default" },
  in_review: { label: "Review", variant: "warning" },
  blocked: { label: "Blocked", variant: "danger" },
  done: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "secondary" },
}

export const priorityTone: Record<TaskPriority, Tone & { rank: number }> = {
  low: { label: "Low", variant: "secondary", rank: 0 },
  medium: { label: "Medium", variant: "default", rank: 1 },
  high: { label: "High", variant: "warning", rank: 2 },
  urgent: { label: "Urgent", variant: "danger", rank: 3 },
}

export const invoiceStatusTone: Record<InvoiceStatus, Tone> = {
  draft: { label: "Draft", variant: "secondary" },
  sent: { label: "Sent", variant: "default" },
  viewed: { label: "Viewed", variant: "default" },
  paid: { label: "Paid", variant: "success" },
  overdue: { label: "Overdue", variant: "danger" },
  void: { label: "Void", variant: "outline" },
}

export const clientStatusTone: Record<ClientStatus, Tone> = {
  active: { label: "Active", variant: "success" },
  archived: { label: "Archived", variant: "secondary" },
}

export const userStatusTone: Record<UserStatus, Tone> = {
  active: { label: "Active", variant: "success" },
  suspended: { label: "Suspended", variant: "warning" },
  deleted: { label: "Deleted", variant: "secondary" },
}

export const invitationStatusTone: Record<InvitationStatus, Tone> = {
  pending: { label: "Pending", variant: "warning" },
  accepted: { label: "Accepted", variant: "success" },
  rejected: { label: "Declined", variant: "secondary" },
  canceled: { label: "Canceled", variant: "secondary" },
}

export const roleLabel: Record<MemberRole, string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Manager",
  employee: "Employee",
}

export const roleDescription: Record<MemberRole, string> = {
  owner: "Full control, including billing and workspace deletion.",
  admin: "Manages members, settings and all workspace data.",
  manager: "Runs projects, clients, tasks and invoices.",
  employee: "Works on assigned projects and tasks.",
}

export type NotificationCategory = "tasks" | "projects" | "invoices" | "team"

export const notificationCategory: Record<NotificationType, NotificationCategory> = {
  task_assigned: "tasks",
  task_due_soon: "tasks",
  comment_added: "tasks",
  mention: "tasks",
  project_due_soon: "projects",
  invoice_sent: "invoices",
  invoice_paid: "invoices",
  invoice_overdue: "invoices",
  member_joined: "team",
  invitation_created: "team",
}
