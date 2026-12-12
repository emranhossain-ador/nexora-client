import {
  Bot,
  CheckCircle2,
  CircleDollarSign,
  FolderKanban,
  Mail,
  Receipt,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"

import { formatRelative } from "@/lib/dates"
import { entityHref } from "@/lib/routes"
import { projectStatusTone, taskStatusTone } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { ActivityLog, EntityType } from "@/types/domain"

import { UserAvatar } from "./user-avatar"

const entityIcon: Record<EntityType, LucideIcon> = {
  project: FolderKanban,
  task: CheckCircle2,
  invoice: Receipt,
  client: Users,
  member: UserPlus,
  organization: Users,
  invitation: Mail,
}

function statusWord(value: unknown): string {
  if (typeof value !== "string") return ""
  const all = { ...projectStatusTone, ...taskStatusTone } as Record<string, { label: string }>
  return (all[value]?.label ?? value).toLowerCase()
}

/** Turns an `activity_log` row (snapshot fields only) into a readable sentence. */
function describe(log: ActivityLog): { verb: string; suffix?: string } {
  const m = log.metadata ?? {}
  switch (log.action) {
    case "task.status_changed":
    case "project.status_changed":
    case "project.updated":
      return { verb: "moved", suffix: m.from && m.to ? `from ${statusWord(m.from)} to ${statusWord(m.to)}` : undefined }
    case "task.completed":
      return { verb: "completed" }
    case "task.assigned":
      return { verb: "assigned", suffix: typeof m.assignee === "string" ? `to ${m.assignee}` : undefined }
    case "task.blocked":
      return { verb: "marked as blocked:" }
    case "invoice.sent":
      return { verb: "sent invoice" }
    case "invoice.paid":
      return { verb: "marked as paid:" }
    case "invoice.payment_recorded":
      return { verb: "recorded a payment on" }
    case "invoice.overdue":
      return { verb: "flagged as overdue:" }
    case "project.created":
      return { verb: "created project" }
    case "project.completed":
      return { verb: "completed project" }
    case "client.created":
      return { verb: "added client" }
    case "invitation.created":
      return { verb: "invited" }
    default:
      return { verb: log.action.replace(/[._]/g, " ") }
  }
}

function iconFor(log: ActivityLog): LucideIcon {
  if (log.action === "invoice.payment_recorded" || log.action === "invoice.paid") return CircleDollarSign
  return entityIcon[log.entityType]
}

export function ActivityFeed({
  items,
  hrefFor,
  className,
}: {
  items: ActivityLog[]
  /** Override where an entity links to (e.g. projects link by slug). */
  hrefFor?: (log: ActivityLog) => string | undefined
  className?: string
}) {
  return (
    <ol className={cn("relative", className)}>
      {items.map((log, index) => {
        const Icon = iconFor(log)
        const isJoin = log.action === "member.joined"
        const { verb, suffix } = describe(log)
        const href = hrefFor?.(log) ?? entityHref(log.entityType, log.entityId)
        const last = index === items.length - 1
        return (
          <li key={log._id} className="relative flex gap-3 pb-5 last:pb-0">
            {last ? null : <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-border" />}
            {log.actorName ? (
              <UserAvatar name={log.actorName} size="md" className="z-10 shrink-0 ring-4 ring-card" />
            ) : (
              <span className="z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground ring-4 ring-card">
                <Bot className="size-4" aria-label="System" />
              </span>
            )}
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-body leading-snug">
                <span className="font-medium">{isJoin ? log.entityName : (log.actorName ?? "System")}</span>{" "}
                <span className="text-muted-foreground">{isJoin ? "joined the workspace" : verb}</span>{" "}
                {isJoin ? null : (
                  <Link href={href} className="font-medium underline-offset-4 hover:text-primary hover:underline">
                    {log.entityName}
                  </Link>
                )}
                {suffix ? <span className="text-muted-foreground"> {suffix}</span> : null}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-meta text-muted-foreground">
                <Icon className="size-3" aria-hidden />
                <time dateTime={log.createdAt}>{formatRelative(log.createdAt)}</time>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
