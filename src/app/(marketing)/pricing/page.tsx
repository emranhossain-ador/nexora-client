import { Check, Minus } from "lucide-react"
import type { Metadata } from "next"

import { plans } from "@/config/plans"
import { FaqSection } from "@/features/marketing/components/faq-section"
import { FinalCta } from "@/features/marketing/components/landing-sections"
import { PricingCards } from "@/features/marketing/components/pricing-cards"

export const metadata: Metadata = { title: "Pricing" }

const rows: { label: string; values: (string | boolean)[] }[] = [
  { label: "Active projects", values: ["Up to 3", "Unlimited", "Unlimited"] },
  { label: "Team members", values: ["Up to 5", "Unlimited", "Unlimited"] },
  { label: "Kanban boards and task lists", values: [true, true, true] },
  { label: "Client directory", values: [true, true, true] },
  { label: "Invoicing and payment tracking", values: ["Basic", true, true] },
  { label: "Reports and analytics", values: [false, true, true] },
  { label: "Roles for managers and admins", values: [false, true, true] },
  { label: "Single sign-on (SSO)", values: [false, false, true] },
  { label: "Support", values: ["Community", "Priority email", "Dedicated manager"] },
]

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <><Check className="mx-auto size-4 text-success" aria-hidden /><span className="sr-only">Included</span></>
  if (value === false) return <><Minus className="mx-auto size-4 text-muted-foreground/50" aria-hidden /><span className="sr-only">Not included</span></>
  return <span className="text-label">{value}</span>
}

export default function PricingPage() {
  return (
    <>
      <section className="border-b py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-label font-semibold text-primary">Pricing</p>
            <h1 className="text-headline text-[2.25rem] text-balance sm:text-display">Pricing that scales with your studio</h1>
            <p className="mt-4 text-[1.0625rem] leading-7 text-muted-foreground">Start free. Every paid plan includes a 14-day trial. Cancel any time.</p>
          </div>
          <PricingCards />
        </div>
      </section>

      <section aria-labelledby="compare-title" className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 id="compare-title" className="mb-8 text-center text-headline text-[1.875rem]">Compare plans</h2>
          <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs md:block">
            <table className="w-full text-left">
              <caption className="sr-only">Feature comparison across plans</caption>
              <thead className="bg-muted/40">
                <tr><th scope="col" className="px-5 py-3.5 text-label font-medium text-muted-foreground">Feature</th>{plans.map((p) => <th key={p.id} scope="col" className="px-5 py-3.5 text-center text-card-title">{p.name}</th>)}</tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((r) => (
                  <tr key={r.label}><th scope="row" className="px-5 py-3.5 text-label font-normal">{r.label}</th>{r.values.map((v, i) => <td key={i} className="px-5 py-3.5 text-center"><Cell value={v} /></td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-4 md:hidden">
            {plans.map((p, pi) => (
              <section key={p.id} aria-label={`${p.name} plan features`} className="rounded-xl border bg-card p-5 shadow-xs">
                <h3 className="mb-3 text-card-title">{p.name}</h3>
                <dl className="divide-y">
                  {rows.map((r) => <div key={r.label} className="flex items-center justify-between gap-4 py-2.5"><dt className="text-label text-muted-foreground">{r.label}</dt><dd className="text-right"><Cell value={r.values[pi]} /></dd></div>)}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </section>

      <FaqSection id="pricing-faq" className="border-t bg-muted/40 py-16 sm:py-20" />
      <FinalCta />
    </>
  )
}
