import type { Metadata } from "next"

import { NotificationsView } from "@/features/notifications/notifications-view"

export const metadata: Metadata = { title: "Notifications" }

/** Data comes from NotificationsProvider in the dashboard layout so the bell and this page share state. */
export default function NotificationsPage() {
  return <NotificationsView />
}
