import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Create account" }

export default function Page() {
  return <RoutePlaceholder title="Create account" phase="Phase 2" />
}
