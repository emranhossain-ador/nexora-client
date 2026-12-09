import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Team members" }

export default function Page() {
  return <RoutePlaceholder title="Team members" phase="Phase 5" />
}
