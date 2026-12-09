import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Projects" }

export default function Page() {
  return <RoutePlaceholder title="Projects" phase="Phase 5" />
}
