import type { Plan } from "@/types/domain"

/**
 * Marketing copy for the three plans in the approved `organization.plan` enum.
 * Prices and limits are placeholder content, not stored in the database.
 */
export type PlanInfo = {
  id: Plan
  name: string
  tagline: string
  monthly: number | null
  yearly: number | null
  featured?: boolean
  cta: string
  features: string[]
}

export const plans: PlanInfo[] = [
  {
    id: "free",
    name: "Free",
    tagline: "For freelancers and small teams getting started.",
    monthly: 0,
    yearly: 0,
    cta: "Start for free",
    features: ["Up to 3 active projects", "5 team members", "Kanban boards and task lists", "Client directory", "Basic invoicing"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For growing studios that live in their pipeline.",
    monthly: 19,
    yearly: 15,
    featured: true,
    cta: "Start 14-day trial",
    features: ["Unlimited projects and tasks", "Unlimited team members", "Reports and analytics", "Invoice payments tracking", "Roles for managers and admins", "Priority email support"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For organizations with security and scale requirements.",
    monthly: null,
    yearly: null,
    cta: "Contact sales",
    features: ["Everything in Pro", "Single sign-on (SSO)", "Audit log retention", "Dedicated success manager", "Custom onboarding and SLAs"],
  },
]
