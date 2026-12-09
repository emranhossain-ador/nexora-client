import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Invoice details" }

export default function Page() {
  return <RoutePlaceholder title="Invoice details" phase="Phase 6" />
}
