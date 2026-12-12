import { BarChart3, CheckCircle2, ShieldCheck, Users } from "lucide-react"
import Link from "next/link"

import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { routes } from "@/lib/routes"

const points = [
  { icon: Users, text: "Clients, projects and invoices in one workspace" },
  { icon: CheckCircle2, text: "Kanban boards your whole team actually uses" },
  { icon: BarChart3, text: "Revenue and delivery reports without spreadsheets" },
  { icon: ShieldCheck, text: "Role-based access for every workspace" },
]

/** Split-screen frame shared by all four authentication pages. */
export function AuthShell({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div aria-hidden className="surface-grid pointer-events-none absolute inset-0 opacity-30 [--border:var(--primary-foreground)]" />
        <Link href={routes.home} className="relative flex items-center gap-2.5 text-lg font-semibold tracking-tight" aria-label="Nexora home">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary-foreground text-primary"><svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 18V6l12 12V6" /></svg></span>
          Nexora
        </Link>
        <div className="relative max-w-md space-y-8">
          <h2 className="text-headline text-balance">Run every client engagement from one calm place.</h2>
          <ul className="grid gap-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-body text-primary-foreground/90"><span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/12"><Icon className="size-4" aria-hidden /></span>{text}</li>
            ))}
          </ul>
        </div>
        <figure className="relative max-w-md rounded-xl bg-primary-foreground/10 p-5 ring-1 ring-primary-foreground/15">
          <blockquote className="text-body leading-relaxed text-primary-foreground/95">“We replaced three tools with Nexora. Invoices go out on time and nobody asks where a project stands anymore.”</blockquote>
          <figcaption className="mt-3 text-label text-primary-foreground/75">Priya Nair · Studio Lead, Northstar Studio</figcaption>
        </figure>
      </aside>

      <main id="main-content" className="flex min-w-0 flex-col bg-background">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Link href={routes.home} className="lg:invisible" aria-label="Nexora home"><Logo /></Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 pb-12 sm:px-0">
          <div className="mb-8 space-y-2">
            <h1 className="text-page-title text-[1.625rem] text-balance">{title}</h1>
            <p className="text-body text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
