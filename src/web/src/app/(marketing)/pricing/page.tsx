import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Pricing" }

export default function Page() {
  return <RoutePlaceholder title="Pricing" phase="Phase 2" />
}
