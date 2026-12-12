import {
  BarChart3,
  Bell,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Receipt,
  Settings,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  description: string
}

export type NavGroup = { label: string; items: NavItem[] }

export const dashboardNav: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { title: "Overview", href: "/dashboard/overview", icon: LayoutDashboard, description: "Your workspace at a glance" },
      { title: "Projects", href: "/dashboard/projects", icon: FolderKanban, description: "Plan and track project delivery" },
      { title: "Tasks", href: "/dashboard/tasks", icon: CheckSquare, description: "Kanban board and task list" },
      { title: "Clients", href: "/dashboard/clients", icon: Users, description: "Companies and contacts" },
      { title: "Team Members", href: "/dashboard/team", icon: UsersRound, description: "People, roles and invitations" },
    ],
  },
  {
    label: "Finance & insights",
    items: [
      { title: "Invoices", href: "/dashboard/invoices", icon: Receipt, description: "Billing and payments" },
      { title: "Reports & Analytics", href: "/dashboard/reports", icon: BarChart3, description: "Performance and revenue analytics" },
    ],
  },
  {
    label: "Account",
    items: [
      { title: "Notifications", href: "/dashboard/notifications", icon: Bell, description: "Alerts and updates" },
      { title: "Settings", href: "/dashboard/settings", icon: Settings, description: "Profile, workspace and billing" },
    ],
  },
]

/** Human labels for path segments, used by the breadcrumb trail. */
export const segmentLabels: Record<string, string> = {
  dashboard: "Dashboard",
  overview: "Overview",
  projects: "Projects",
  tasks: "Tasks",
  clients: "Clients",
  team: "Team Members",
  invoices: "Invoices",
  reports: "Reports & Analytics",
  notifications: "Notifications",
  settings: "Settings",
}
