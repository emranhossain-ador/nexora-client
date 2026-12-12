"use client"

import { LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense } from "react"

import { Logo, LogoMark } from "@/components/shared/logo"
import { UserAvatar } from "@/components/shared/user-avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { dashboardNav, type NavItem } from "@/config/navigation"
import { useNotifications } from "@/features/notifications/notifications-context"
import { routes } from "@/lib/routes"
import { roleLabel } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { MemberRole } from "@/types/domain"
import type { OrganizationMembership, UserSummary } from "@/types/views"

import { HelpDialog } from "./help-dialog"
import { WorkspaceSwitcher } from "./workspace-switcher"

const activeStyles =
  "relative h-9 text-sidebar-foreground [&>svg]:text-muted-foreground data-[active=true]:bg-primary-soft data-[active=true]:font-medium data-[active=true]:text-primary-soft-foreground data-[active=true]:[&>svg]:text-primary before:absolute before:inset-y-2 before:-left-2 before:w-[3px] before:rounded-r-full before:bg-primary before:opacity-0 data-[active=true]:before:opacity-100 group-data-[collapsible=icon]:before:hidden"

/**
 * The active state needs usePathname(), which must sit inside Suspense on dynamic
 * routes. Only this tiny piece is wrapped, so the sidebar itself hydrates together
 * with its provider (a Suspense boundary around the whole sidebar caused a
 * hydration mismatch on mobile).
 */
function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarMenuButton asChild isActive={active} tooltip={item.title} className={activeStyles}>
      <Link href={item.href} onClick={() => setOpenMobile(false)} aria-current={active ? "page" : undefined}>
        <item.icon />
        <span>{item.title}</span>
      </Link>
    </SidebarMenuButton>
  )
}

function ActiveNavLink({ item }: { item: NavItem }) {
  const pathname = usePathname()
  return <NavLink item={item} active={pathname === item.href || pathname.startsWith(item.href + "/")} />
}

export function AppSidebar({
  user,
  role,
  memberships,
  activeOrganizationId,
}: {
  user: UserSummary
  role: MemberRole
  memberships: OrganizationMembership[]
  activeOrganizationId: string
}) {
  const { unreadCount } = useNotifications()
  const { setOpenMobile, state } = useSidebar()

  return (
    <Sidebar collapsible="icon" aria-label="Main navigation">
      <SidebarHeader className="gap-3 p-3">
        <Link
          href={routes.overview}
          onClick={() => setOpenMobile(false)}
          className="flex h-8 items-center px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          aria-label="Nexora home"
        >
          {state === "collapsed" ? <LogoMark /> : <Logo />}
        </Link>
        <WorkspaceSwitcher memberships={memberships} activeId={activeOrganizationId} />
      </SidebarHeader>

      <SidebarContent className="px-1">
        {dashboardNav.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-meta font-medium">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isNotifications = item.href === routes.notifications
                  return (
                    <SidebarMenuItem key={item.href}>
                      <Suspense fallback={<NavLink item={item} active={false} />}>
                        <ActiveNavLink item={item} />
                      </Suspense>
                      {isNotifications && unreadCount > 0 ? (
                        <SidebarMenuBadge className="rounded-full bg-primary text-primary-foreground peer-data-[active=true]/menu-button:text-primary-foreground">
                          {unreadCount}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-2 p-3">
        <SidebarMenu>
          <HelpDialog />
        </SidebarMenu>
        <SidebarSeparator className="mx-0" />
        <div className={cn("flex items-center gap-2.5 rounded-lg p-1", "group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:p-0")}>
          <UserAvatar name={user.name} image={user.image} size="md" />
          <div className="min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            <p className="truncate text-label font-medium">{user.name}</p>
            <p className="truncate text-meta text-muted-foreground">{roleLabel[role]}</p>
          </div>
          <Link
            href={routes.login}
            aria-label="Log out"
            title="Log out"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground sm:size-8"
          >
            <LogOut className="size-4" />
          </Link>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
