"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"

import type { Notification } from "@/types/domain"
import { MOCK_NOW_ISO } from "@/config/mock"

type NotificationsContextValue = {
  notifications: Notification[]
  unreadCount: number
  markRead: (id: string) => void
  markUnread: (id: string) => void
  markAllRead: () => void
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null)

/**
 * Holds notification read state for the whole dashboard so the topbar badge
 * and the notifications page always agree. Client-side only: nothing is
 * persisted until a backend exists.
 */
export function NotificationsProvider({ initial, children }: { initial: Notification[]; children: React.ReactNode }) {
  const [notifications, setNotifications] = useState(initial)

  const markRead = useCallback((id: string) => {
    setNotifications((rows) => rows.map((n) => (n._id === id && n.readAt === null ? { ...n, readAt: MOCK_NOW_ISO } : n)))
  }, [])
  const markUnread = useCallback((id: string) => {
    setNotifications((rows) => rows.map((n) => (n._id === id ? { ...n, readAt: null } : n)))
  }, [])
  const markAllRead = useCallback(() => {
    setNotifications((rows) => rows.map((n) => (n.readAt === null ? { ...n, readAt: MOCK_NOW_ISO } : n)))
  }, [])

  const value = useMemo(
    () => ({ notifications, unreadCount: notifications.filter((n) => n.readAt === null).length, markRead, markUnread, markAllRead }),
    [notifications, markRead, markUnread, markAllRead]
  )
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error("useNotifications must be used inside NotificationsProvider")
  return ctx
}
