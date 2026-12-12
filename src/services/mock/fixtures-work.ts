import { MOCK_ACTIVE_ORG_ID } from "@/config/mock"
import { computeInvoiceTotals, lineAmountMinor } from "@/lib/money"
import type {
  ActivityLog,
  ChecklistItem,
  Invoice,
  InvoiceLineItem,
  InvoicePayment,
  Notification,
  Task,
  TaskPriority,
  TaskStatus,
} from "@/types/domain"

import { at } from "./dates"
import {
  activityId,
  clientId,
  invoiceId,
  notificationId,
  paymentId,
  projectId,
  taskId,
  userId,
} from "./ids"

const ORG = MOCK_ACTIVE_ORG_ID

type TaskSeed = {
  p: number
  title: string
  status: TaskStatus
  priority: TaskPriority
  who: number[]
  due: number | null
  tags?: string[]
  est?: number
  desc?: string
  check?: ChecklistItem[]
}

const check = (...items: [string, boolean][]): ChecklistItem[] =>
  items.map(([text, done]) => ({ text, done }))

const taskSeeds: TaskSeed[] = [
  { p: 1, title: "Audit existing brand assets", status: "done", priority: "high", who: [3, 5], due: -30, tags: ["research"], est: 360 },
  { p: 1, title: "Moodboard and visual direction", status: "done", priority: "medium", who: [5], due: -20, tags: ["design"], est: 480 },
  { p: 1, title: "Logo concepts, round one", status: "done", priority: "high", who: [5, 7], due: -10, tags: ["design", "logo"], est: 960 },
  { p: 1, title: "Logo concepts, round two", status: "in_review", priority: "high", who: [5], due: 1, tags: ["design", "logo"], est: 720, desc: "Refine the two shortlisted directions based on client feedback from Friday's review.", check: check(["Apply feedback on wordmark spacing", true], ["Export SVG and PNG sets", true], ["Prepare presentation deck", false]) },
  { p: 1, title: "Typography and colour system", status: "in_progress", priority: "high", who: [7], due: 4, tags: ["design", "system"], est: 600 },
  { p: 1, title: "Brand guidelines document", status: "todo", priority: "medium", who: [3], due: 14, tags: ["documentation"], est: 900 },
  { p: 1, title: "Social media template kit", status: "todo", priority: "low", who: [7], due: 18, tags: ["design", "social"], est: 480 },

  { p: 2, title: "Define portal information architecture", status: "done", priority: "high", who: [3], due: -40, tags: ["ux"], est: 720 },
  { p: 2, title: "SSO integration spike", status: "blocked", priority: "urgent", who: [4, 6], due: 3, tags: ["engineering", "auth"], est: 480, desc: "Waiting on the client's IT team to provide the identity-provider metadata and a sandbox tenant." },
  { p: 2, title: "Dashboard widgets API contract", status: "in_progress", priority: "high", who: [2, 4], due: 6, tags: ["engineering", "api"], est: 600, check: check(["Draft OpenAPI spec", true], ["Review with Helix engineers", false], ["Publish mock server", false]) },
  { p: 2, title: "Customer ticket list UI", status: "in_progress", priority: "medium", who: [6], due: 9, tags: ["frontend"], est: 840 },
  { p: 2, title: "Usage analytics page", status: "todo", priority: "medium", who: [4], due: 20, tags: ["frontend", "charts"], est: 720 },
  { p: 2, title: "Accessibility audit", status: "todo", priority: "high", who: [3], due: 30, tags: ["a11y"], est: 480 },
  { p: 2, title: "Legacy portal retirement plan", status: "cancelled", priority: "low", who: [2], due: -5, tags: ["planning"] },

  { p: 3, title: "Booking flow wireframes", status: "done", priority: "high", who: [3, 5], due: -25, tags: ["ux"], est: 600 },
  { p: 3, title: "Calendar availability component", status: "in_review", priority: "urgent", who: [6], due: 0, tags: ["frontend"], est: 720 },
  { p: 3, title: "Payment step redesign", status: "in_progress", priority: "urgent", who: [5, 6], due: 2, tags: ["ux", "frontend"], est: 900, desc: "Reduce form fields, add Apple Pay and Google Pay, and surface errors inline." },
  { p: 3, title: "Confirmation email templates", status: "todo", priority: "medium", who: [5], due: 5, tags: ["design", "email"], est: 360 },
  { p: 3, title: "Mobile QA pass", status: "todo", priority: "high", who: [3], due: 9, tags: ["qa"], est: 480 },

  { p: 4, title: "Fleet map prototype", status: "in_progress", priority: "high", who: [4, 8], due: 8, tags: ["frontend", "maps"], est: 1200 },
  { p: 4, title: "Alert rules engine UI", status: "todo", priority: "high", who: [6], due: 15, tags: ["frontend"], est: 960 },
  { p: 4, title: "Driver detail view", status: "todo", priority: "medium", who: [8], due: 22, tags: ["frontend"], est: 600 },
  { p: 4, title: "Export to CSV", status: "todo", priority: "low", who: [4], due: 35, tags: ["engineering"], est: 240 },
  { p: 4, title: "Performance budget review", status: "in_review", priority: "medium", who: [2], due: 3, tags: ["performance"], est: 300 },

  { p: 5, title: "Kickoff workshop", status: "todo", priority: "high", who: [3, 7], due: 8, tags: ["workshop"], est: 240 },
  { p: 5, title: "Packaging photo shoot brief", status: "todo", priority: "medium", who: [7], due: 12, tags: ["content"], est: 180 },
  { p: 5, title: "Sitemap draft", status: "todo", priority: "medium", who: [3], due: 16, tags: ["ux"], est: 300 },

  { p: 6, title: "Onboarding user interviews", status: "done", priority: "medium", who: [1], due: -50, tags: ["research"], est: 600 },
  { p: 6, title: "KYC step prototype", status: "blocked", priority: "high", who: [4], due: -3, tags: ["prototype"], est: 480, desc: "Blocked until Quartz compliance signs off on the required identity checks." },
  { p: 6, title: "Compliance copy review", status: "in_progress", priority: "medium", who: [1], due: 10, tags: ["content"], est: 240 },

  { p: 7, title: "Intake form UAT", status: "done", priority: "high", who: [5], due: -30, tags: ["qa"] },
  { p: 7, title: "Launch checklist", status: "done", priority: "medium", who: [2], due: -22, tags: ["release"] },
  { p: 7, title: "Handover documentation", status: "done", priority: "low", who: [3], due: -21, tags: ["documentation"] },

  { p: 8, title: "Trailer landing section", status: "done", priority: "high", who: [6, 7], due: -50, tags: ["frontend"] },
  { p: 8, title: "Press kit download page", status: "done", priority: "medium", who: [5], due: -48, tags: ["frontend"] },

  { p: 9, title: "Token architecture (colour, spacing)", status: "done", priority: "high", who: [1, 3], due: -60, tags: ["system"] },
  { p: 9, title: "Button and input components", status: "done", priority: "medium", who: [5, 6], due: -30, tags: ["components"] },
  { p: 9, title: "Data table component", status: "in_progress", priority: "high", who: [6], due: 5, tags: ["components"], est: 960 },
  { p: 9, title: "Chart theming guidelines", status: "in_progress", priority: "medium", who: [7], due: 12, tags: ["charts", "documentation"], est: 360 },
  { p: 9, title: "Accessibility documentation", status: "todo", priority: "medium", who: [3], due: 25, tags: ["a11y", "documentation"] },
  { p: 9, title: "Dark mode QA", status: "in_review", priority: "high", who: [5], due: 2, tags: ["qa"], est: 360 },

  { p: 10, title: "Discovery interviews", status: "todo", priority: "high", who: [2, 4], due: 16, tags: ["research"], est: 600 },
  { p: 11, title: "Legal portal wireframes", status: "cancelled", priority: "medium", who: [3], due: -100, tags: ["ux"] },
]

const positionByStatus = new Map<TaskStatus, number>()

export const tasks: Task[] = taskSeeds.map((t, index) => {
  const position = positionByStatus.get(t.status) ?? 0
  positionByStatus.set(t.status, position + 1)
  const completedAt = t.status === "done" && t.due !== null ? at(t.due - 1, 15) : null
  return {
    _id: taskId(index + 1),
    organizationId: ORG,
    projectId: projectId(t.p),
    parentId: null,
    title: t.title,
    description: t.desc ?? null,
    status: t.status,
    priority: t.priority,
    assigneeIds: t.who.map(userId),
    position,
    startDate: null,
    dueDate: t.due === null ? null : at(t.due),
    estimateMinutes: t.est ?? null,
    tags: t.tags ?? [],
    checklist: t.check ?? [],
    completedAt,
    deletedAt: null,
    createdBy: userId(t.who[0]),
    updatedBy: userId(t.who[0]),
    createdAt: at((t.due ?? 0) - 25),
    updatedAt: at(Math.min((t.due ?? 0) - 2, -1)),
  }
})

// ---------------------------------------------------------------- invoices

type LineSeed = [description: string, quantity: number, unitMajor: number]

type InvoiceSeed = {
  n: number
  client: number
  project: number | null
  status: Invoice["status"]
  currency: string
  lines: LineSeed[]
  discount?: number
  taxBp?: number
  issue: number | null
  due: number | null
  paid?: { day: number; amount: number | "full"; method: InvoicePayment["method"]; ref?: string }[]
  viewed?: number
  voided?: number
  notes?: string
}

const invoiceSeeds: InvoiceSeed[] = [
  { n: 1, client: 7, project: 7, status: "paid", currency: "USD", lines: [["Discovery and UX research", 1, 4800], ["Prototype build", 1, 14500], ["UAT support", 1, 3200]], issue: -120, due: -90, paid: [{ day: -88, amount: "full", method: "bank_transfer", ref: "ACH-20260912" }] },
  { n: 2, client: 8, project: 8, status: "paid", currency: "USD", lines: [["Landing page design", 1, 9000], ["Front-end development", 1, 11500]], issue: -95, due: -65, paid: [{ day: -60, amount: "full", method: "card" }] },
  { n: 3, client: 1, project: 1, status: "paid", currency: "USD", lines: [["Brand strategy workshop", 1, 6500], ["Identity design, phase one", 1, 12000]], issue: -55, due: -25, paid: [{ day: -22, amount: "full", method: "bank_transfer", ref: "WIRE-77120" }] },
  { n: 4, client: 3, project: 2, status: "paid", currency: "USD", lines: [["Portal discovery", 1, 8000], ["Information architecture and wireframes", 1, 9600]], issue: -70, due: -40, paid: [{ day: -38, amount: "full", method: "bank_transfer" }] },
  { n: 5, client: 2, project: 3, status: "paid", currency: "GBP", lines: [["Booking redesign, phase one", 1, 14400]], taxBp: 2000, issue: -40, due: -10, paid: [{ day: -9, amount: "full", method: "bank_transfer", ref: "BACS-4412" }] },
  { n: 6, client: 6, project: 6, status: "overdue", currency: "USD", lines: [["Onboarding research", 1, 7200], ["Interactive prototype", 1, 5400]], issue: -50, due: -20, viewed: -48 },
  { n: 7, client: 4, project: 4, status: "overdue", currency: "USD", lines: [["Fleet dashboard, milestone one", 1, 18000]], issue: -35, due: -5, viewed: -33 },
  { n: 8, client: 1, project: 1, status: "sent", currency: "USD", lines: [["Identity design, phase two", 1, 12500], ["Brand guidelines", 1, 4000]], discount: 500, issue: -8, due: 22 },
  { n: 9, client: 3, project: 2, status: "viewed", currency: "USD", lines: [["Portal build, milestone one", 1, 21000]], issue: -12, due: 18, viewed: -10 },
  { n: 10, client: 2, project: 3, status: "sent", currency: "GBP", lines: [["Booking redesign, phase two", 1, 13200]], taxBp: 2000, issue: -3, due: 27 },
  { n: 11, client: 4, project: 4, status: "sent", currency: "USD", lines: [["Fleet dashboard, milestone two", 1, 16500]], issue: -20, due: 10, paid: [{ day: -6, amount: 8000, method: "bank_transfer", ref: "ACH-20261203" }] },
  { n: 12, client: 5, project: 5, status: "draft", currency: "EUR", lines: [["Packaging site discovery", 1, 6000]], issue: null, due: null, notes: "Draft prepared ahead of the kickoff workshop." },
  { n: 13, client: 1, project: null, status: "void", currency: "USD", lines: [["Duplicate retainer invoice", 1, 3500]], issue: -45, due: -15, voided: -44 },
  { n: 14, client: 3, project: 2, status: "draft", currency: "USD", lines: [["Portal build, milestone two", 1, 19500]], issue: null, due: null },
]

const currencyExp = (c: string) => (c === "JPY" ? 0 : 2)

export const invoices: Invoice[] = invoiceSeeds.map((s) => {
  const exp = 10 ** currencyExp(s.currency)
  const lineItems: InvoiceLineItem[] = s.lines.map(([description, quantity, unitMajor]) => {
    const unitAmountMinor = unitMajor * exp
    return { description, quantity, unitAmountMinor, amountMinor: lineAmountMinor(quantity, unitAmountMinor) }
  })
  const discountMinor = (s.discount ?? 0) * exp
  const taxRateBasisPoints = s.taxBp ?? 0
  const { subtotalMinor, taxMinor, totalMinor } = computeInvoiceTotals(lineItems, discountMinor, taxRateBasisPoints)

  const payments: InvoicePayment[] = (s.paid ?? []).map((p, i) => ({
    id: paymentId(s.n * 4 + i),
    amountMinor: p.amount === "full" ? totalMinor : p.amount * exp,
    paidAt: at(p.day, 10),
    method: p.method,
    reference: p.ref,
    recordedBy: userId(2),
    createdAt: at(p.day, 10, 5),
  }))
  const paidAmountMinor = payments.reduce((sum, p) => sum + p.amountMinor, 0)
  const finalized = s.status !== "draft"
  const number = finalized ? `INV-northstar-2026-${String(s.n).padStart(5, "0")}` : null

  return {
    _id: invoiceId(s.n),
    organizationId: ORG,
    number,
    clientId: clientId(s.client),
    projectId: s.project === null ? null : projectId(s.project),
    status: s.status,
    currency: s.currency,
    lineItems,
    discountMinor,
    taxRateBasisPoints,
    subtotalMinor,
    taxMinor,
    totalMinor,
    paidAmountMinor,
    payments,
    issueDate: s.issue === null ? null : at(s.issue),
    dueDate: s.due === null ? null : at(s.due),
    sentAt: finalized && s.issue !== null ? at(s.issue, 9) : null,
    viewedAt: s.viewed === undefined ? null : at(s.viewed, 14),
    paidAt: s.status === "paid" && payments.length > 0 ? payments[payments.length - 1].paidAt : null,
    voidedAt: s.voided === undefined ? null : at(s.voided, 11),
    notes: s.notes ?? null,
    terms: "Payment due within the stated terms. Late payments may incur a 1.5% monthly fee.",
    createdBy: userId(2),
    createdAt: at((s.issue ?? -2) - 1),
    updatedAt: at(Math.min((s.issue ?? -2) + 2, -1)),
  }
})

// ----------------------------------------------------------- notifications

type NotificationSeed = Pick<Notification, "type" | "title" | "body" | "entityType" | "entityId"> & {
  ago: number
  hour: number
  read: boolean
  link: string
}

const notificationSeeds: NotificationSeed[] = [
  { type: "task_due_soon", title: "Calendar availability component is due today", body: "Tomás Silva · Cedar & Pine Booking Redesign", entityType: "task", entityId: taskId(16), link: "/dashboard/tasks", ago: 0, hour: 7, read: false },
  { type: "invoice_overdue", title: "Invoice INV-northstar-2026-00007 is 5 days overdue", body: "Orbit Logistics · $18,000.00", entityType: "invoice", entityId: invoiceId(7), link: "/dashboard/invoices/" + invoiceId(7), ago: 0, hour: 6, read: false },
  { type: "task_assigned", title: "Daniel Okafor assigned you to “Dashboard widgets API contract”", body: "Helix Customer Portal", entityType: "task", entityId: taskId(10), link: "/dashboard/tasks", ago: 0, hour: 5, read: false },
  { type: "invoice_paid", title: "Payment received for INV-northstar-2026-00011", body: "$8,000.00 via bank transfer from Orbit Logistics", entityType: "invoice", entityId: invoiceId(11), link: "/dashboard/invoices/" + invoiceId(11), ago: 6, hour: 10, read: true },
  { type: "project_due_soon", title: "Cedar & Pine Booking Redesign is due in 12 days", body: "3 tasks remaining", entityType: "project", entityId: projectId(3), link: "/dashboard/projects/cedar-pine-booking-redesign", ago: 1, hour: 8, read: false },
  { type: "mention", title: "Priya Nair mentioned you in “SSO integration spike”", body: "Can you confirm whether the sandbox tenant has arrived?", entityType: "task", entityId: taskId(9), link: "/dashboard/tasks", ago: 1, hour: 15, read: true },
  { type: "comment_added", title: "Sofia Rossi commented on “Logo concepts, round two”", body: "Updated the lockup with the tighter spacing. Ready for another look.", entityType: "task", entityId: taskId(4), link: "/dashboard/tasks", ago: 2, hour: 11, read: true },
  { type: "member_joined", title: "Hannah Weiss joined the workspace", body: null, entityType: "member", entityId: userId(7), link: "/dashboard/team", ago: 4, hour: 9, read: true },
  { type: "invitation_created", title: "Invitation sent to liam.bennett@example.com", body: "Role: Employee · expires in 5 days", entityType: "invitation", entityId: userId(0), link: "/dashboard/team", ago: 2, hour: 9, read: true },
  { type: "invoice_sent", title: "Invoice INV-northstar-2026-00010 was sent to Cedar & Pine", body: "£15,840.00 · due in 27 days", entityType: "invoice", entityId: invoiceId(10), link: "/dashboard/invoices/" + invoiceId(10), ago: 3, hour: 9, read: true },
  { type: "task_assigned", title: "Marcus Lee assigned you to “Compliance copy review”", body: "Quartz Onboarding Flow", entityType: "task", entityId: taskId(30), link: "/dashboard/tasks", ago: 5, hour: 13, read: true },
  { type: "invoice_paid", title: "Payment received for INV-northstar-2026-00005", body: "£17,280.00 via bank transfer from Cedar & Pine", entityType: "invoice", entityId: invoiceId(5), link: "/dashboard/invoices/" + invoiceId(5), ago: 9, hour: 10, read: true },
  { type: "project_due_soon", title: "Brightwave Brand Refresh is due in 3 weeks", body: "On track · 3 of 7 tasks complete", entityType: "project", entityId: projectId(1), link: "/dashboard/projects/brightwave-brand-refresh", ago: 7, hour: 8, read: true },
  { type: "task_due_soon", title: "Dark mode QA is due in 2 days", body: "Internal Design System", entityType: "task", entityId: taskId(41), link: "/dashboard/tasks", ago: 8, hour: 8, read: true },
]

export const notifications: Notification[] = notificationSeeds.map((n, i) => ({
  _id: notificationId(i + 1),
  organizationId: ORG,
  userId: userId(1),
  type: n.type,
  title: n.title,
  body: n.body,
  entityType: n.entityType,
  entityId: n.entityId,
  link: n.link,
  readAt: n.read ? at(-n.ago, n.hour + 1) : null,
  expireAt: null,
  createdAt: at(-n.ago, n.hour),
}))

// ------------------------------------------------------------ activity log

type ActivitySeed = {
  actor: number | null
  action: string
  entityType: ActivityLog["entityType"]
  entityId: string
  entityName: string
  metadata?: Record<string, unknown>
  ago: number
  hour: number
}

const nameOf: Record<number, string> = {
  1: "Amelia Hart", 2: "Daniel Okafor", 3: "Priya Nair", 4: "Marcus Lee",
  5: "Sofia Rossi", 6: "Tomás Silva", 7: "Hannah Weiss", 8: "Kenji Mori",
}

const activitySeeds: ActivitySeed[] = [
  { actor: 6, action: "task.status_changed", entityType: "task", entityId: taskId(16), entityName: "Calendar availability component", metadata: { from: "in_progress", to: "in_review" }, ago: 0, hour: 8 },
  { actor: 2, action: "task.assigned", entityType: "task", entityId: taskId(10), entityName: "Dashboard widgets API contract", metadata: { assignee: "Amelia Hart" }, ago: 0, hour: 5 },
  { actor: null, action: "invoice.overdue", entityType: "invoice", entityId: invoiceId(7), entityName: "INV-northstar-2026-00007", ago: 0, hour: 0 },
  { actor: 5, action: "task.status_changed", entityType: "task", entityId: taskId(4), entityName: "Logo concepts, round two", metadata: { from: "in_progress", to: "in_review" }, ago: 1, hour: 16 },
  { actor: 4, action: "task.blocked", entityType: "task", entityId: taskId(9), entityName: "SSO integration spike", ago: 1, hour: 14 },
  { actor: 2, action: "invoice.payment_recorded", entityType: "invoice", entityId: invoiceId(11), entityName: "INV-northstar-2026-00011", metadata: { amountMinor: 800000 }, ago: 6, hour: 10 },
  { actor: 1, action: "invitation.created", entityType: "invitation", entityId: userId(0), entityName: "liam.bennett@example.com", ago: 2, hour: 9 },
  { actor: 2, action: "invoice.sent", entityType: "invoice", entityId: invoiceId(10), entityName: "INV-northstar-2026-00010", ago: 3, hour: 9 },
  { actor: 7, action: "member.joined", entityType: "member", entityId: userId(7), entityName: "Hannah Weiss", ago: 4, hour: 9 },
  { actor: 3, action: "project.updated", entityType: "project", entityId: projectId(3), entityName: "Cedar & Pine Booking Redesign", metadata: { from: "planning", to: "active" }, ago: 5, hour: 11 },
  { actor: 6, action: "task.completed", entityType: "task", entityId: taskId(37), entityName: "Button and input components", ago: 6, hour: 16 },
  { actor: 1, action: "client.created", entityType: "client", entityId: clientId(10), entityName: "Solstice Energy", ago: 14, hour: 10 },
  { actor: 3, action: "task.completed", entityType: "task", entityId: taskId(3), entityName: "Logo concepts, round one", ago: 10, hour: 15 },
  { actor: 1, action: "project.created", entityType: "project", entityId: projectId(10), entityName: "Solstice Energy Audit Tool", ago: 13, hour: 10 },
  { actor: 2, action: "invoice.paid", entityType: "invoice", entityId: invoiceId(5), entityName: "INV-northstar-2026-00005", ago: 9, hour: 10 },
  { actor: 4, action: "project.status_changed", entityType: "project", entityId: projectId(6), entityName: "Quartz Onboarding Flow", metadata: { from: "active", to: "on_hold" }, ago: 12, hour: 13 },
  { actor: 5, action: "task.completed", entityType: "task", entityId: taskId(2), entityName: "Moodboard and visual direction", ago: 20, hour: 17 },
  { actor: 2, action: "project.completed", entityType: "project", entityId: projectId(7), entityName: "Atlas Patient Intake App", ago: 20, hour: 12 },
  { actor: 1, action: "client.created", entityType: "client", entityId: clientId(5), entityName: "Verdant Foods", ago: 26, hour: 11 },
  { actor: 3, action: "task.completed", entityType: "task", entityId: taskId(1), entityName: "Audit existing brand assets", ago: 31, hour: 14 },
]

export const activityLogs: ActivityLog[] = activitySeeds.map((a, i) => ({
  _id: activityId(i + 1),
  organizationId: ORG,
  actorId: a.actor === null ? null : userId(a.actor),
  actorName: a.actor === null ? null : nameOf[a.actor],
  action: a.action,
  entityType: a.entityType,
  entityId: a.entityId,
  entityName: a.entityName,
  metadata: a.metadata ?? null,
  ip: null,
  createdAt: at(-a.ago, a.hour),
}))
