import { ArrowRight, BarChart3, CheckCircle2, CheckSquare, CircleDollarSign, FolderKanban, GitBranch, Layers, ShieldCheck, Sparkles, Timer, Users, UsersRound, Zap } from "lucide-react"
import Link from "next/link"

import { AvatarGroup } from "@/components/shared/avatar-group"
import { PriorityBadge, RoleBadge } from "@/components/shared/status-badges"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { routes } from "@/lib/routes"

import { ProductPreview } from "./product-preview"

function SectionHeading({ eyebrow, title, description, align = "center" }: { eyebrow: string; title: string; description?: string; align?: "center" | "left" }) {
  return (
    <div className={align === "center" ? "mx-auto mb-12 max-w-2xl text-center" : "mb-6 max-w-xl"}>
      <p className="mb-3 text-label font-semibold text-primary">{eyebrow}</p>
      <h2 className="text-headline text-[1.875rem] text-balance sm:text-[2.25rem]">{title}</h2>
      {description ? <p className="mt-3 text-body text-muted-foreground">{description}</p> : null}
    </div>
  )
}

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div aria-hidden className="surface-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <Link href="/#features" className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-label shadow-xs transition-colors hover:bg-accent">
            <Badge className="px-1.5">New</Badge> Reports &amp; analytics are here <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
          </Link>
          <h1 className="text-headline text-[2.25rem] text-balance sm:text-display">Clients, projects and invoices in one calm workspace</h1>
          <p className="mx-auto mt-5 max-w-xl text-[1.0625rem] leading-7 text-muted-foreground text-pretty">Nexora helps small teams plan the work, ship it on time and get paid, without juggling five different tools.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto"><Link href={routes.register}>Get started free <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto"><Link href={routes.overview}>Explore the live demo</Link></Button>
          </div>
          <p className="mt-4 text-meta text-muted-foreground">Free plan available · No credit card required</p>
        </div>
        <div className="relative mx-auto mt-14 max-w-5xl">
          <ProductPreview />
        </div>
      </div>
    </section>
  )
}

const features = [
  { icon: Users, title: "Client CRM", text: "Keep contacts, billing details and history for every client in a single, searchable directory." },
  { icon: FolderKanban, title: "Project planning", text: "Track status, deadlines and progress that updates itself as tasks are completed." },
  { icon: CheckSquare, title: "Kanban tasks", text: "Drag cards across To do, In progress, Review and Done with priorities and assignees." },
  { icon: CircleDollarSign, title: "Invoicing", text: "Build invoices from line items, send them, and record payments as they arrive." },
  { icon: BarChart3, title: "Reports & analytics", text: "See revenue, delivery health and team output at a glance, filtered by date range." },
  { icon: ShieldCheck, title: "Roles & workspaces", text: "Separate workspaces and clear roles keep the right people in the right places." },
]

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Features" title="Everything your team needs to deliver client work" description="Replace scattered spreadsheets, boards and billing tools with one connected system." />
        <h2 id="features-title" className="sr-only">Features</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-md">
              <span className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground"><Icon className="size-5" aria-hidden /></span>
              <h3 className="text-card-title">{title}</h3>
              <p className="mt-1.5 text-label font-normal text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const steps = [
  { icon: Users, title: "Add your clients", text: "Import or add the companies you work with, including billing currency and contacts." },
  { icon: Layers, title: "Plan projects and tasks", text: "Create a project, break it into tasks and assign them to the right people." },
  { icon: Zap, title: "Deliver with your team", text: "Move work across the board. Progress, deadlines and activity stay current on their own." },
  { icon: CircleDollarSign, title: "Invoice and get paid", text: "Send an invoice straight from the project and record the payment when it lands." },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-20 border-y bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="How it works" title="From first client to final payment in four steps" />
        <h2 id="how-title" className="sr-only">How it works</h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-2xl bg-card p-6 ring-1 ring-border">
              <span className="mb-4 flex items-center gap-3"><span className="tabular inline-flex size-8 items-center justify-center rounded-full bg-primary text-label font-semibold text-primary-foreground">{i + 1}</span><Icon className="size-5 text-muted-foreground" aria-hidden /></span>
              <h3 className="text-card-title">{title}</h3>
              <p className="mt-1.5 text-label font-normal text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const kanbanCols = [
  { title: "To do", cards: [["Typography system", "high"], ["Social template kit", "low"]] },
  { title: "In progress", cards: [["Payment step redesign", "urgent"], ["Widgets API contract", "high"]] },
  { title: "Done", cards: [["Logo concepts, round one", "high"]] },
] as const

export function ProjectManagement() {
  const points = ["Statuses, deadlines and owners for every project", "Progress calculated from completed tasks, never typed in", "Blocked work is flagged instead of hidden", "A timeline of everything that changed and who changed it"]
  return (
    <section aria-labelledby="pm-title" className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeading align="left" eyebrow="Project management" title="Know exactly where every project stands" description="Nexora keeps the plan and the reality in sync, so status meetings become a quick glance." />
          <h2 id="pm-title" className="sr-only">Project management</h2>
          <ul className="grid gap-3">
            {points.map((p) => <li key={p} className="flex gap-3 text-body"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />{p}</li>)}
          </ul>
        </div>
        <div aria-hidden className="grid grid-cols-3 gap-3 rounded-2xl border bg-muted/50 p-3 shadow-xs">
          {kanbanCols.map((c) => (
            <div key={c.title} className="min-w-0 space-y-2.5">
              <p className="px-1 text-meta font-medium text-muted-foreground">{c.title}</p>
              {c.cards.map(([t, p]) => (
                <div key={t} className="space-y-2 rounded-lg border bg-card p-2.5 shadow-xs"><p className="text-meta leading-snug font-medium">{t}</p><PriorityBadge priority={p} /></div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const roster = [
  { _id: "1", name: "Amelia Hart", role: "owner" as const }, { _id: "2", name: "Daniel Okafor", role: "admin" as const },
  { _id: "3", name: "Priya Nair", role: "manager" as const }, { _id: "5", name: "Sofia Rossi", role: "employee" as const },
]

export function Collaboration() {
  return (
    <section aria-labelledby="collab-title" className="border-y bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div aria-hidden className="order-2 space-y-3 rounded-2xl border bg-card p-4 shadow-xs lg:order-1">
          {roster.map((m) => (
            <div key={m._id} className="flex items-center gap-3 rounded-lg border p-3"><UserAvatar name={m.name} size="lg" /><span className="flex-1 text-label font-medium">{m.name}</span><RoleBadge role={m.role} /></div>
          ))}
          <div className="flex items-center justify-between rounded-lg bg-primary-soft px-3 py-2.5 text-label text-primary-soft-foreground"><span>2 invitations pending</span><AvatarGroup people={roster} size="xs" /></div>
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeading align="left" eyebrow="Team collaboration" title="Bring the whole team in, with the right access" description="Invite colleagues by email and give each person a role. Owners and admins manage the workspace; managers run projects; employees focus on their tasks." />
          <h2 id="collab-title" className="sr-only">Team collaboration</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[[UsersRound, "Invite by email"], [GitBranch, "Assign work to anyone"], [Timer, "Due-date reminders"], [Sparkles, "Activity you can trust"]].map(([Icon, label]) => {
              const I = Icon as typeof Users
              return <li key={String(label)} className="flex items-center gap-3 text-label font-medium"><span className="inline-flex size-9 items-center justify-center rounded-lg bg-card ring-1 ring-border"><I className="size-4 text-primary" aria-hidden /></span>{String(label)}</li>
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

const benefits = [
  { title: "One source of truth", text: "Clients, projects, tasks and invoices stay connected, so nothing is retyped." },
  { title: "Fewer status meetings", text: "Live progress and deadlines answer the question before anyone asks it." },
  { title: "Get paid faster", text: "Invoice from the project, track what is overdue, and follow up in a click." },
  { title: "Built for small teams", text: "Fast setup, a clean interface and no features you need a consultant to use." },
]

export function Benefits() {
  return (
    <section aria-labelledby="benefits-title" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Why Nexora" title="Less admin. More delivery." />
        <h2 id="benefits-title" className="sr-only">Benefits</h2>
        <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => (
            <div key={b.title} className="border-t-2 border-primary pt-4"><dt className="text-card-title">{b.title}</dt><dd className="mt-1.5 text-label font-normal text-muted-foreground">{b.text}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const quotes = [
  { name: "Priya Nair", role: "Studio Lead, Northstar Studio", text: "We replaced three tools with Nexora. Invoices go out on time and nobody asks where a project stands anymore." },
  { name: "Marcus Lee", role: "Engineering Manager, Helix Robotics", text: "The board is genuinely pleasant to use. Blocked work is visible, so problems surface a week earlier." },
  { name: "Hannah Weiss", role: "Operations, Pixel Forge", text: "Setup took an afternoon. Clients, projects and billing finally live in the same place." },
]

export function Testimonials() {
  return (
    <section aria-labelledby="love-title" className="border-y bg-muted/40 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Loved by small teams" title="Teams that ship use Nexora" description="Sample testimonials for this demo project." />
        <h2 id="love-title" className="sr-only">Testimonials</h2>
        <ul className="grid gap-5 lg:grid-cols-3">
          {quotes.map((q) => (
            <li key={q.name} className="flex flex-col justify-between gap-6 rounded-2xl border bg-card p-6 shadow-xs">
              <blockquote className="text-body leading-relaxed">“{q.text}”</blockquote>
              <figcaption className="flex items-center gap-3"><UserAvatar name={q.name} size="lg" /><span><span className="block text-label font-medium">{q.name}</span><span className="block text-meta text-muted-foreground">{q.role}</span></span></figcaption>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
          <div aria-hidden className="surface-grid pointer-events-none absolute inset-0 opacity-25 [--border:var(--primary-foreground)]" />
          <h2 id="cta-title" className="relative text-headline text-[1.875rem] text-balance sm:text-[2.25rem]">Ready to run your studio from one workspace?</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-body text-primary-foreground/85">Start free, invite your team and send your first invoice today.</p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto"><Link href={routes.register}>Create your workspace</Link></Button>
            <Button asChild size="lg" variant="ghost" className="w-full text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto"><Link href={routes.overview}>Explore the demo</Link></Button>
          </div>
        </div>
      </div>
    </section>
  )
}
