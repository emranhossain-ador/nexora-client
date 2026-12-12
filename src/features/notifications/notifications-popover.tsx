"use client"

import { Bell, CheckCheck } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatRelative } from "@/lib/dates"
import { entityHref, routes } from "@/lib/routes"
import { cn } from "@/lib/utils"

import { NotificationIcon } from "./notification-item"
import { useNotifications } from "./notifications-context"

export function NotificationsPopover() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [open, setOpen] = useState(false)
  const latest = notifications.slice(0, 5)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}>
          <Bell className="size-[1.1rem]" />
          {unreadCount > 0 ? (
            <span className="absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-4 font-semibold text-primary-foreground ring-2 ring-background">
              {unreadCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(24rem,calc(100vw-1.5rem))] gap-0 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-card-title">Notifications</h2>
          <Button variant="ghost" size="sm" onClick={markAllRead} disabled={unreadCount === 0} className="-mr-2 h-8 text-primary">
            <CheckCheck /> Mark all read
          </Button>
        </div>
        <ul className="max-h-[22rem] divide-y overflow-y-auto">
          {latest.map((n) => {
            const unread = n.readAt === null
            return (
              <li key={n._id}>
                <Link
                  href={entityHref(n.entityType, n.entityId)}
                  onClick={() => {
                    markRead(n._id)
                    setOpen(false)
                  }}
                  className={cn("flex gap-3 px-4 py-3 transition-colors hover:bg-accent", unread && "bg-primary-soft/40")}
                >
                  <NotificationIcon type={n.type} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("line-clamp-2 text-label", unread ? "font-medium" : "text-muted-foreground")}>{n.title}</span>
                    <span className="mt-0.5 block text-meta text-muted-foreground">{formatRelative(n.createdAt)}</span>
                  </span>
                  {unread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="border-t p-2">
          <Button asChild variant="ghost" size="sm" className="w-full" onClick={() => setOpen(false)}>
            <Link href={routes.notifications}>View all notifications</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
