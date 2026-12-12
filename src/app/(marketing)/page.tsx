import Link from "next/link"

import { Button } from "@/components/ui/button"
import { FaqSection } from "@/features/marketing/components/faq-section"
import { Benefits, Collaboration, Features, FinalCta, Hero, HowItWorks, ProjectManagement, Testimonials } from "@/features/marketing/components/landing-sections"
import { PricingCards } from "@/features/marketing/components/pricing-cards"
import { routes } from "@/lib/routes"

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <ProjectManagement />
      <Collaboration />
      <Benefits />
      <Testimonials />
      <section aria-labelledby="pricing-preview-title" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-label font-semibold text-primary">Pricing</p>
            <h2 id="pricing-preview-title" className="text-headline text-[1.875rem] text-balance sm:text-[2.25rem]">Simple pricing that grows with your team</h2>
            <p className="mt-3 text-body text-muted-foreground">Start free. Upgrade when you need more.</p>
          </div>
          <PricingCards showToggle={false} />
          <div className="mt-8 text-center"><Button asChild variant="ghost"><Link href={routes.pricing}>Compare all plans</Link></Button></div>
        </div>
      </section>
      <FaqSection className="border-t bg-muted/40 py-20 sm:py-24" />
      <FinalCta />
    </>
  )
}
