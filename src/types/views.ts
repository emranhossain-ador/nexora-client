import type {
  Client,
  Invitation,
  Invoice,
  Member,
  Organization,
  Project,
  Task,
  User,
} from "@/types/domain"

/**
 * View models: domain documents joined with the few fields a screen needs.
 * Real APIs would return the same shape (or the services layer would assemble
 * it); either way UI code depends on these, not on fixture internals.
 */

export type UserSummary = Pick<User, "_id" | "name" | "email" | "image">
export type ClientSummary = Pick<Client, "_id" | "name" | "companyName" | "status" | "currency">
export type ProjectSummary = Pick<Project, "_id" | "name" | "slug" | "color">

/** Progress is always derived from tasks; nothing is stored (docs §4.9). */
export type TaskProgress = {
  total: number
  done: number
  open: number
  percent: number
}

export type ProjectView = Project & {
  /** True for records created in this browser session only (no detail page exists yet). */
  localOnly?: boolean
  client: ClientSummary | null
  members: UserSummary[]
  createdByUser: UserSummary | null
  progress: TaskProgress
  isOverdue: boolean
}

export type TaskView = Task & {
  project: ProjectSummary
  assignees: UserSummary[]
}

export type ClientView = Client & {
  localOnly?: boolean
  projectCount: number
  activeProjectCount: number
  invoiceCount: number
  /** Amounts in the client's own currency. */
  billedMinor: number
  outstandingMinor: number
}

export type InvoiceView = Invoice & {
  localOnly?: boolean
  client: ClientSummary
  project: Pick<Project, "_id" | "name" | "slug"> | null
  balanceMinor: number
  /** Derived, not a stored status: some money received, balance remaining. */
  isPartiallyPaid: boolean
}

export type MemberView = {
  member: Member
  user: User
  projectCount: number
  openTaskCount: number
  completedTaskCount: number
}

export type InvitationView = Invitation & { inviter: UserSummary | null }

export type OrganizationMembership = {
  organization: Organization
  role: Member["role"]
}

export type SearchItem = {
  id: string
  type: "project" | "task" | "client" | "invoice" | "page"
  title: string
  subtitle: string
  href: string
}
