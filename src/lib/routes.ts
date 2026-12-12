import type { EntityType } from "@/types/domain"

/** Single source of truth for application URLs. */
export const routes = {
  home: "/",
  pricing: "/pricing",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  overview: "/dashboard/overview",
  projects: "/dashboard/projects",
  project: (slug: string) => `/dashboard/projects/${slug}`,
  tasks: "/dashboard/tasks",
  clients: "/dashboard/clients",
  client: (id: string) => `/dashboard/clients/${id}`,
  team: "/dashboard/team",
  invoices: "/dashboard/invoices",
  invoice: (id: string) => `/dashboard/invoices/${id}`,
  reports: "/dashboard/reports",
  notifications: "/dashboard/notifications",
  settings: "/dashboard/settings",
} as const

/**
 * Notification and activity rows reference entities polymorphically, so
 * hrefs are derived here from `entityType` + `entityId` instead of trusting
 * a server-provided path prefix.
 */
export function entityHref(entityType: EntityType | null, entityId: string | null): string {
  if (!entityType || !entityId) return routes.overview
  switch (entityType) {
    case "client":
      return routes.client(entityId)
    case "invoice":
      return routes.invoice(entityId)
    case "member":
    case "invitation":
      return routes.team
    case "task":
      return routes.tasks
    case "project":
      return routes.projects
    default:
      return routes.settings
  }
}
