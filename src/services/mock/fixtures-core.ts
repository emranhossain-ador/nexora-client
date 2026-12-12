import { MOCK_ACTIVE_ORG_ID } from "@/config/mock"
import type {
  Client,
  Invitation,
  Member,
  Organization,
  Project,
  User,
} from "@/types/domain"

import { at } from "./dates"
import {
  clientId,
  invitationId,
  memberId,
  orgId,
  projectId,
  userId,
} from "./ids"

const ORG = MOCK_ACTIVE_ORG_ID

export const organizations: Organization[] = [
  {
    _id: orgId(1),
    name: "Northstar Studio",
    slug: "northstar",
    logo: null,
    metadata: null,
    status: "active",
    billingEmail: "billing@northstar.studio",
    defaultCurrency: "USD",
    timezone: "Europe/London",
    plan: "pro",
    createdAt: at(-420),
    updatedAt: at(-12),
  },
  {
    _id: orgId(2),
    name: "Lumen Labs",
    slug: "lumen-labs",
    logo: null,
    metadata: null,
    status: "active",
    billingEmail: null,
    defaultCurrency: "USD",
    timezone: "UTC",
    plan: "free",
    createdAt: at(-60),
    updatedAt: at(-60),
  },
]

const baseUser = { emailVerified: true, image: null, platformRole: "none" as const }

export const users: User[] = [
  { ...baseUser, _id: userId(1), name: "Amelia Hart", email: "amelia@northstar.studio", status: "active", createdAt: at(-420), updatedAt: at(-30) },
  { ...baseUser, _id: userId(2), name: "Daniel Okafor", email: "daniel@northstar.studio", status: "active", createdAt: at(-400), updatedAt: at(-30) },
  { ...baseUser, _id: userId(3), name: "Priya Nair", email: "priya@northstar.studio", status: "active", createdAt: at(-380), updatedAt: at(-30) },
  { ...baseUser, _id: userId(4), name: "Marcus Lee", email: "marcus@northstar.studio", status: "active", createdAt: at(-300), updatedAt: at(-30) },
  { ...baseUser, _id: userId(5), name: "Sofia Rossi", email: "sofia@northstar.studio", status: "active", createdAt: at(-250), updatedAt: at(-30) },
  { ...baseUser, _id: userId(6), name: "Tomás Silva", email: "tomas@northstar.studio", status: "active", createdAt: at(-200), updatedAt: at(-30) },
  { ...baseUser, _id: userId(7), name: "Hannah Weiss", email: "hannah@northstar.studio", status: "active", createdAt: at(-120), updatedAt: at(-30) },
  { ...baseUser, _id: userId(8), name: "Kenji Mori", email: "kenji@northstar.studio", status: "suspended", createdAt: at(-90), updatedAt: at(-9) },
]

export const members: Member[] = [
  { _id: memberId(1), organizationId: ORG, userId: userId(1), role: "owner", createdAt: at(-420), updatedAt: at(-420) },
  { _id: memberId(2), organizationId: ORG, userId: userId(2), role: "admin", createdAt: at(-400), updatedAt: at(-400) },
  { _id: memberId(3), organizationId: ORG, userId: userId(3), role: "manager", createdAt: at(-380), updatedAt: at(-380) },
  { _id: memberId(4), organizationId: ORG, userId: userId(4), role: "manager", createdAt: at(-300), updatedAt: at(-300) },
  { _id: memberId(5), organizationId: ORG, userId: userId(5), role: "employee", createdAt: at(-250), updatedAt: at(-250) },
  { _id: memberId(6), organizationId: ORG, userId: userId(6), role: "employee", createdAt: at(-200), updatedAt: at(-200) },
  { _id: memberId(7), organizationId: ORG, userId: userId(7), role: "employee", createdAt: at(-120), updatedAt: at(-120) },
  { _id: memberId(8), organizationId: ORG, userId: userId(8), role: "employee", createdAt: at(-90), updatedAt: at(-9) },
  // The demo user also belongs to a second (mostly empty) workspace.
  { _id: memberId(9), organizationId: orgId(2), userId: userId(1), role: "owner", createdAt: at(-60), updatedAt: at(-60) },
]

export const invitations: Invitation[] = [
  { _id: invitationId(1), organizationId: ORG, email: "liam.bennett@example.com", role: "employee", status: "pending", expiresAt: at(5), inviterId: userId(1), createdAt: at(-2), updatedAt: at(-2) },
  { _id: invitationId(2), organizationId: ORG, email: "zoe.carter@example.com", role: "manager", status: "pending", expiresAt: at(3), inviterId: userId(2), createdAt: at(-4), updatedAt: at(-4) },
  { _id: invitationId(3), organizationId: ORG, email: "old.contact@example.com", role: "employee", status: "canceled", expiresAt: at(-20), inviterId: userId(1), createdAt: at(-30), updatedAt: at(-24) },
]

type ClientSeed = {
  n: number
  name: string
  companyName: string
  email: string
  phone: string
  city: string
  region: string
  country: string
  line1: string
  postalCode: string
  currency: string
  status: Client["status"]
  notes: string | null
  created: number
}

const clientSeeds: ClientSeed[] = [
  { n: 1, name: "Brightwave Media", companyName: "Brightwave Media Ltd", email: "hello@brightwave.example", phone: "+1 212 555 0142", city: "New York", region: "NY", country: "US", line1: "245 Hudson Street", postalCode: "10013", currency: "USD", status: "active", notes: "Prefers weekly Friday updates. Primary contact is Nora Bright.", created: -310 },
  { n: 2, name: "Cedar & Pine Hospitality", companyName: "Cedar & Pine Hospitality Group", email: "studio@cedarpine.example", phone: "+44 117 496 0123", city: "Bristol", region: "England", country: "GB", line1: "18 Harbour Road", postalCode: "BS1 5TY", currency: "GBP", status: "active", notes: "VAT registered. Invoices are issued in GBP.", created: -260 },
  { n: 3, name: "Helix Robotics", companyName: "Helix Robotics Inc.", email: "ops@helixrobotics.example", phone: "+1 415 555 0178", city: "San Francisco", region: "CA", country: "US", line1: "500 Howard Street", postalCode: "94105", currency: "USD", status: "active", notes: null, created: -230 },
  { n: 4, name: "Orbit Logistics", companyName: "Orbit Logistics LLC", email: "it@orbitlogistics.example", phone: "+1 312 555 0119", city: "Chicago", region: "IL", country: "US", line1: "77 W Wacker Drive", postalCode: "60601", currency: "USD", status: "active", notes: "Net-30 terms. Procurement approves all invoices.", created: -190 },
  { n: 5, name: "Verdant Foods", companyName: "Verdant Foods B.V.", email: "brand@verdantfoods.example", phone: "+31 20 555 0166", city: "Amsterdam", region: "NH", country: "NL", line1: "Keizersgracht 120", postalCode: "1015 CW", currency: "EUR", status: "active", notes: "New client. Discovery workshop scheduled.", created: -26 },
  { n: 6, name: "Quartz Financial", companyName: "Quartz Financial Partners", email: "digital@quartzfin.example", phone: "+1 617 555 0133", city: "Boston", region: "MA", country: "US", line1: "1 Federal Street", postalCode: "02110", currency: "USD", status: "active", notes: "Project paused pending compliance review.", created: -170 },
  { n: 7, name: "Atlas Health", companyName: "Atlas Health Systems", email: "product@atlashealth.example", phone: "+1 512 555 0190", city: "Austin", region: "TX", country: "US", line1: "600 Congress Avenue", postalCode: "78701", currency: "USD", status: "active", notes: null, created: -210 },
  { n: 8, name: "Pixel Forge Games", companyName: "Pixel Forge Interactive Inc.", email: "team@pixelforge.example", phone: "+1 416 555 0154", city: "Toronto", region: "ON", country: "CA", line1: "88 Queen Street E", postalCode: "M5C 1S6", currency: "USD", status: "active", notes: null, created: -160 },
  { n: 9, name: "Meridian Law", companyName: "Meridian Law LLP", email: "admin@meridianlaw.example", phone: "+1 202 555 0127", city: "Washington", region: "DC", country: "US", line1: "1200 K Street NW", postalCode: "20005", currency: "USD", status: "archived", notes: "Engagement ended. Archived for record keeping.", created: -240 },
  { n: 10, name: "Solstice Energy", companyName: "Solstice Energy Corp.", email: "digital@solstice.example", phone: "+1 303 555 0108", city: "Denver", region: "CO", country: "US", line1: "1801 California Street", postalCode: "80202", currency: "USD", status: "active", notes: "Proposal accepted. Kickoff in January.", created: -14 },
]

export const clients: Client[] = clientSeeds.map((c) => ({
  _id: clientId(c.n),
  organizationId: ORG,
  name: c.name,
  companyName: c.companyName,
  email: c.email,
  phone: c.phone,
  address: { line1: c.line1, line2: "", city: c.city, region: c.region, postalCode: c.postalCode, country: c.country },
  taxId: null,
  currency: c.currency,
  status: c.status,
  notes: c.notes,
  deletedAt: null,
  createdBy: userId(1),
  createdAt: at(c.created),
  updatedAt: at(Math.min(c.created + 20, -1)),
}))

type ProjectSeed = {
  n: number
  name: string
  slug: string
  status: Project["status"]
  client: number | null
  members: number[]
  start: number
  due: number
  color: string
  description: string
}

const projectSeeds: ProjectSeed[] = [
  { n: 1, name: "Brightwave Brand Refresh", slug: "brightwave-brand-refresh", status: "active", client: 1, members: [1, 3, 5, 7], start: -60, due: 21, color: "#6366f1", description: "A full visual identity refresh for Brightwave Media: logo, typography, colour system and brand guidelines, rolled out across web and social." },
  { n: 2, name: "Helix Customer Portal", slug: "helix-customer-portal", status: "active", client: 3, members: [2, 3, 4, 6], start: -90, due: 45, color: "#8b5cf6", description: "A self-serve portal where Helix customers track devices, open support tickets and review usage analytics." },
  { n: 3, name: "Cedar & Pine Booking Redesign", slug: "cedar-pine-booking-redesign", status: "active", client: 2, members: [3, 5, 6], start: -45, due: 12, color: "#10b981", description: "Redesign of the room booking flow to reduce drop-off at the payment step and improve mobile conversion." },
  { n: 4, name: "Orbit Fleet Dashboard", slug: "orbit-fleet-dashboard", status: "active", client: 4, members: [2, 4, 6, 8], start: -30, due: 60, color: "#0ea5e9", description: "A real-time fleet monitoring dashboard with map view, alert rules and driver detail pages." },
  { n: 5, name: "Verdant Packaging Site", slug: "verdant-packaging-site", status: "planning", client: 5, members: [3, 7], start: 7, due: 75, color: "#22c55e", description: "A product and sustainability site for Verdant's new compostable packaging range." },
  { n: 6, name: "Quartz Onboarding Flow", slug: "quartz-onboarding-flow", status: "on_hold", client: 6, members: [1, 4], start: -75, due: 30, color: "#f59e0b", description: "Digital onboarding flow for new retail investors. On hold while compliance reviews the KYC step." },
  { n: 7, name: "Atlas Patient Intake App", slug: "atlas-patient-intake-app", status: "completed", client: 7, members: [2, 3, 5], start: -150, due: -20, color: "#14b8a6", description: "Mobile-friendly patient intake forms integrated with Atlas Health's scheduling system." },
  { n: 8, name: "Pixel Forge Launch Site", slug: "pixel-forge-launch-site", status: "completed", client: 8, members: [5, 6, 7], start: -120, due: -45, color: "#ec4899", description: "Marketing site and press kit for the launch of Pixel Forge's flagship game." },
  { n: 9, name: "Internal Design System", slug: "internal-design-system", status: "active", client: null, members: [1, 3, 5, 6, 7], start: -100, due: 90, color: "#a855f7", description: "Nexora's own component library: tokens, accessible components and chart theming shared across client projects." },
  { n: 10, name: "Solstice Energy Audit Tool", slug: "solstice-energy-audit-tool", status: "planning", client: 10, members: [2, 4], start: 14, due: 100, color: "#f97316", description: "A web tool that guides facility managers through an energy audit and generates a prioritised savings report." },
  { n: 11, name: "Meridian Legal Portal", slug: "meridian-legal-portal", status: "cancelled", client: 9, members: [3], start: -200, due: -90, color: "#64748b", description: "Client portal for secure document exchange. Cancelled after the engagement ended." },
]

export const projects: Project[] = projectSeeds.map((p) => ({
  _id: projectId(p.n),
  organizationId: ORG,
  name: p.name,
  slug: p.slug,
  description: p.description,
  status: p.status,
  clientId: p.client === null ? null : clientId(p.client),
  memberIds: p.members.map(userId),
  startDate: at(p.start),
  dueDate: at(p.due),
  color: p.color,
  deletedAt: null,
  createdBy: userId(p.members[0]),
  // Projects that start in the future were still created in the past.
  createdAt: at(p.start > 0 ? -(p.n + 8) : p.start - 2),
  updatedAt: at(Math.min(p.start + 15, -1)),
}))
