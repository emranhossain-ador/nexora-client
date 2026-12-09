import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Invoices" }

export default function Page() {
  return <RoutePlaceholder title="Invoices" phase="Phase 6" />
}
