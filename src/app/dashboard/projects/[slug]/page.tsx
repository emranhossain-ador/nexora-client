import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Project details" }

export default function Page() {
  return <RoutePlaceholder title="Project details" phase="Phase 5" />
}
