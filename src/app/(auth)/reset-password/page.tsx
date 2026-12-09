import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Reset password" }

export default function Page() {
  return <RoutePlaceholder title="Reset password" phase="Phase 2" />
}
