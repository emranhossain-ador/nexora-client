"use client"

import { BellOff, CheckCheck, Mail, MailOpen } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/empty-state"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { daysFromNow, formatRelative } from "@/lib/dates"
import { entityHref } from "@/lib/routes"
import { notificationCategory } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { Notification } from "@/types/domain"

import { NotificationIcon } from "./notification-item"
import { useNotifications } from "./notifications-context"

function groupOf(n: Notification): string {
  const d = daysFromNow(n.createdAt)
  return d >= 0 ? "Today" : d === -1 ? "Yesterday" : d > -8 ? "Earlier this week" : "Older"
}
const groupOrder = ["Today", "Yesterday", "Earlier this week", "Older"]

export function NotificationsView() {
  const { notifications, unreadCount, markRead, markUnread, markAllRead } = useNotifications()
  const [tab, setTab] = useState("all")

  const counts = useMemo(() => {
    const c = { all: notifications.length, unread: unreadCount, tasks: 0, projects: 0, invoices: 0, team: 0 }
    for (const n of notifications) c[notificationCategory[n.type]]++
    return c
  }, [notifications, unreadCount])

  const visible = notifications.filter((n) => (tab === "all" ? true : tab === "unread" ? n.readAt === null : notificationCategory[n.type] === tab))
  const groups = groupOrder.map((g) => ({ label: g, rows: visible.filter((n) => groupOf(n) === g) })).filter((g) => g.rows.length > 0)

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Notifications"
        description={unreadCount > 0 ? `You have ${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}.` : "You're all caught up."}
        actions={<Button variant="outline" disabled={unreadCount === 0} onClick={() => { markAllRead(); toast.success("All notifications marked as read") }}><CheckCheck /> Mark all as read</Button>}
      />

      <FilterTabs label="Filter notifications" value={tab} onChange={setTab} options={[{ value: "all", label: "All", count: counts.all }, { value: "unread", label: "Unread", count: counts.unread }, { value: "tasks", label: "Tasks", count: counts.tasks }, { value: "projects", label: "Projects", count: counts.projects }, { value: "invoices", label: "Invoices", count: counts.invoices }, { value: "team", label: "Team", count: counts.team }]} />

      {visible.length === 0 ? (
        <EmptyState icon={BellOff} title={tab === "unread" ? "No unread notifications" : "Nothing here yet"} description={tab === "unread" ? "You've read everything. New activity will show up here." : "Notifications in this category will appear here."} action={tab !== "all" ? <Button variant="outline" onClick={() => setTab("all")}>Show all notifications</Button> : undefined} />
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.label} aria-label={g.label}>
              <h2 className="mb-2 px-1 text-meta font-medium text-muted-foreground">{g.label}</h2>
              <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
                {g.rows.map((n) => {
                  const unread = n.readAt === null
                  return (
                    <li key={n._id} className={cn("flex items-start gap-1 pr-2 transition-colors", unread && "bg-primary-soft/40")}>
                      <Link href={entityHref(n.entityType, n.entityId)} onClick={() => markRead(n._id)} className="flex min-w-0 flex-1 items-start gap-3 p-4 hover:bg-accent/60">
                        <NotificationIcon type={n.type} />
                        <span className="min-w-0 flex-1">
                          <span className={cn("block text-label", unread ? "font-semibold" : "font-medium")}>{n.title}</span>
                          {n.body ? <span className="mt-0.5 block text-label font-normal text-muted-foreground">{n.body}</span> : null}
                          <span className="mt-1 block text-meta text-muted-foreground">{formatRelative(n.createdAt)}</span>
                        </span>
                        {unread ? <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" role="img" aria-label="Unread" /> : null}
                      </Link>
                      <Button variant="ghost" size="icon-sm" className="mt-3 shrink-0" onClick={() => (unread ? markRead(n._id) : markUnread(n._id))} aria-label={unread ? "Mark as read" : "Mark as unread"} title={unread ? "Mark as read" : "Mark as unread"}>
                        {unread ? <MailOpen /> : <Mail />}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </PageContainer>
  )
}
