import { SidebarProvider } from "@/components/ui/sidebar"
import { NotificationsProvider } from "@/features/notifications/notifications-context"
import {
  getActiveOrganization,
  getCurrentMember,
  getCurrentUser,
  getMemberships,
  getNotifications,
  getSearchIndex,
} from "@/services"

import { AppSidebar } from "./app-sidebar"
import { Topbar } from "./topbar"

/**
 * Server component: loads the data the chrome needs, then hands it to the
 * interactive client pieces (sidebar, topbar).
 */
export async function DashboardShell({ children }: { children: React.ReactNode }) {
  const [user, organization, member, memberships, notifications, searchItems] = await Promise.all([
    getCurrentUser(),
    getActiveOrganization(),
    getCurrentMember(),
    getMemberships(),
    getNotifications(),
    getSearchIndex(),
  ])
  const summary = { _id: user._id, name: user.name, email: user.email, image: user.image }

  return (
    <NotificationsProvider initial={notifications}>
      <SidebarProvider>
        <a
          href="#main-content"
          className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-label text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <AppSidebar user={summary} role={member.role} memberships={memberships} activeOrganizationId={organization._id} />
        <div className="relative flex min-h-svh min-w-0 flex-1 flex-col bg-background">
          <Topbar user={summary} role={member.role} searchItems={searchItems} />
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
            {children}
          </main>
        </div>
      </SidebarProvider>
    </NotificationsProvider>
  )
}
