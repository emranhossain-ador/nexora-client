import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  ["Is Nexora free to try?", "Yes. The Free plan covers small teams with up to three active projects, and every paid plan starts with a 14-day trial. No credit card is required to sign up."],
  ["Can I invite my whole team and clients?", "You can invite as many teammates as your plan allows and give each one a role: owner, admin, manager or employee. Clients are stored as contacts you invoice and attach to projects."],
  ["How does invoicing work?", "Create an invoice from line items, preview the totals, send it, and record payments as they arrive. Sent invoices are locked so figures can't change; to correct one you void it and issue a new one."],
  ["Does it support more than one currency?", "Each client and invoice has its own currency, and your workspace has a default. Amounts are stored precisely in minor units, so rounding never drifts."],
  ["Can I run several workspaces?", "Yes. One account can belong to multiple workspaces and switch between them. Data is separated per workspace and access is based on your membership role."],
  ["Is my data safe?", "Every record belongs to exactly one workspace and is only visible to its members. Sensitive actions like voiding invoices or removing members are limited by role."],
] as const

export function FaqSection({ id = "faq", className }: { id?: string; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={className}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-10 text-center">
          <h2 id={`${id}-title`} className="text-headline text-[1.875rem] sm:text-[2.25rem]">Frequently asked questions</h2>
          <p className="mt-3 text-body text-muted-foreground">Everything you need to know before getting started.</p>
        </div>
        <Accordion type="single" collapsible className="rounded-xl border bg-card px-5 shadow-xs">
          {faqs.map(([q, a], i) => (
            <AccordionItem key={q} value={`item-${i}`}>
              <AccordionTrigger className="py-4 text-left text-body font-medium">{q}</AccordionTrigger>
              <AccordionContent className="pb-4 text-body text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
