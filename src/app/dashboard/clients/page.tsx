import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Clients" }

export default function Page() {
  return <RoutePlaceholder title="Clients" phase="Phase 5" />
}
