import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Client details" }

export default function Page() {
  return <RoutePlaceholder title="Client details" phase="Phase 5" />
}
