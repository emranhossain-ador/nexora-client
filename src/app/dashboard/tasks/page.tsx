import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Tasks" }

export default function Page() {
  return <RoutePlaceholder title="Tasks" phase="Phase 5" />
}
