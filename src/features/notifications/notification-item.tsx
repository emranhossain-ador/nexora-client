import {
  AtSign,
  CalendarClock,
  CircleDollarSign,
  ClipboardCheck,
  Clock,
  Mail,
  MessageSquare,
  Send,
  TriangleAlert,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import { notificationCategory } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { NotificationType } from "@/types/domain"

const icons: Record<NotificationType, LucideIcon> = {
  task_assigned: ClipboardCheck,
  task_due_soon: Clock,
  comment_added: MessageSquare,
  mention: AtSign,
  invoice_sent: Send,
  invoice_paid: CircleDollarSign,
  invoice_overdue: TriangleAlert,
  member_joined: UserPlus,
  invitation_created: Mail,
  project_due_soon: CalendarClock,
}

const tones: Record<NotificationType, string> = {
  task_assigned: "bg-primary-soft text-primary-soft-foreground",
  task_due_soon: "bg-warning-soft text-warning-soft-foreground",
  comment_added: "bg-primary-soft text-primary-soft-foreground",
  mention: "bg-primary-soft text-primary-soft-foreground",
  invoice_sent: "bg-primary-soft text-primary-soft-foreground",
  invoice_paid: "bg-success-soft text-success-soft-foreground",
  invoice_overdue: "bg-danger-soft text-danger-soft-foreground",
  member_joined: "bg-muted text-muted-foreground",
  invitation_created: "bg-muted text-muted-foreground",
  project_due_soon: "bg-warning-soft text-warning-soft-foreground",
}

export function NotificationIcon({ type, className }: { type: NotificationType; className?: string }) {
  const Icon = icons[type]
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full", tones[type], className)} data-category={notificationCategory[type]}>
      <Icon className="size-4" aria-hidden />
    </span>
  )
}
