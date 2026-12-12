"use client"

import { Check } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { plans } from "@/config/plans"
import { routes } from "@/lib/routes"
import { cn } from "@/lib/utils"

export function PricingCards({ showToggle = true }: { showToggle?: boolean }) {
  const [yearly, setYearly] = useState(true)
  return (
    <div className="space-y-8">
      {showToggle ? (
        <div className="flex items-center justify-center gap-3">
          <div role="group" aria-label="Billing period" className="inline-flex rounded-full border bg-card p-1 shadow-xs">
            {[{ v: false, l: "Monthly" }, { v: true, l: "Yearly" }].map((o) => (
              <button key={o.l} type="button" aria-pressed={yearly === o.v} onClick={() => setYearly(o.v)} className={cn("h-9 rounded-full px-4 text-label font-medium transition-colors", yearly === o.v ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>{o.l}</button>
            ))}
          </div>
          <Badge variant="success">Save 20%</Badge>
        </div>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((p) => {
          const price = yearly ? p.yearly : p.monthly
          return (
            <article key={p.id} className={cn("relative flex flex-col rounded-2xl border bg-card p-6 shadow-xs", p.featured && "border-primary shadow-md ring-1 ring-primary/30")}>
              {p.featured ? <Badge className="absolute -top-2.5 left-6 bg-primary text-primary-foreground">Most popular</Badge> : null}
              <h3 className="text-section">{p.name}</h3>
              <p className="mt-1 min-h-10 text-label text-muted-foreground">{p.tagline}</p>
              <p className="mt-5 flex items-baseline gap-1.5">
                <span className="text-headline text-[2.5rem]">{price === null ? "Custom" : `$${price}`}</span>
                {price !== null ? <span className="text-label text-muted-foreground">per user / month{yearly && price > 0 ? ", billed yearly" : ""}</span> : null}
              </p>
              <Button asChild size="lg" variant={p.featured ? "default" : "outline"} className="mt-6">
                <Link href={p.id === "enterprise" ? "mailto:sales@nexora.app" : routes.register}>{p.cta}</Link>
              </Button>
              <ul className="mt-6 grid gap-3 border-t pt-6">
                {p.features.map((f) => <li key={f} className="flex gap-2.5 text-label"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{f}</li>)}
              </ul>
            </article>
          )
        })}
      </div>
    </div>
  )
}
