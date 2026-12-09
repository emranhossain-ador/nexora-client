import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Overview" }

export default function Page() {
  return <RoutePlaceholder title="Overview" phase="Phase 4" />
}
