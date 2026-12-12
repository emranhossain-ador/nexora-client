import { Badge } from "@/components/ui/badge"
import {
  clientStatusTone,
  invitationStatusTone,
  invoiceStatusTone,
  priorityTone,
  projectStatusTone,
  roleLabel,
  taskStatusTone,
  userStatusTone,
} from "@/lib/status"
import type {
  ClientStatus,
  InvitationStatus,
  InvoiceStatus,
  MemberRole,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
  UserStatus,
} from "@/types/domain"

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const t = projectStatusTone[status]
  return <Badge variant={t.variant} dot>{t.label}</Badge>
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const t = taskStatusTone[status]
  return <Badge variant={t.variant} dot>{t.label}</Badge>
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const t = priorityTone[priority]
  return <Badge variant={t.variant}>{t.label}</Badge>
}

export function InvoiceStatusBadge({ status, partial = false }: { status: InvoiceStatus; partial?: boolean }) {
  if (partial) return <Badge variant="warning" dot>Partially paid</Badge>
  const t = invoiceStatusTone[status]
  return <Badge variant={t.variant} dot>{t.label}</Badge>
}

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const t = clientStatusTone[status]
  return <Badge variant={t.variant} dot>{t.label}</Badge>
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const t = userStatusTone[status]
  return <Badge variant={t.variant} dot>{t.label}</Badge>
}

export function InvitationStatusBadge({ status }: { status: InvitationStatus }) {
  const t = invitationStatusTone[status]
  return <Badge variant={t.variant} dot>{t.label}</Badge>
}

export function RoleBadge({ role }: { role: MemberRole }) {
  return <Badge variant={role === "owner" ? "default" : "secondary"}>{roleLabel[role]}</Badge>
}
