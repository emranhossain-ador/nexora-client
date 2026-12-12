import Link from "next/link"

import { Logo } from "@/components/shared/logo"
import { routes } from "@/lib/routes"

const columns = [
  { title: "Product", links: [["Features", "/#features"], ["How it works", "/#how-it-works"], ["Pricing", routes.pricing], ["Live demo", routes.overview]] },
  { title: "Workspace", links: [["Projects", routes.projects], ["Tasks", routes.tasks], ["Clients", routes.clients], ["Invoices", routes.invoices]] },
  { title: "Account", links: [["Sign in", routes.login], ["Create account", routes.register], ["Reset password", routes.forgotPassword]] },
]

export function MarketingFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-label text-muted-foreground">The CRM and project workspace for teams that ship. A portfolio project built with Next.js, TypeScript and Tailwind CSS.</p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-3 text-label font-semibold">{c.title}</h2>
            <ul className="grid gap-2">
              {c.links.map(([label, href]) => <li key={label}><Link href={href} className="text-label text-muted-foreground transition-colors hover:text-foreground">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-meta text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 Nexora. Demo application with sample data.</p>
          <p>No real accounts, payments or emails are involved.</p>
        </div>
      </div>
    </footer>
  )
}
