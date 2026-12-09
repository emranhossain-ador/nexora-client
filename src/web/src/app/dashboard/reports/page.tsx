import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Reports & Analytics" }

export default function Page() {
  return <RoutePlaceholder title="Reports & Analytics" phase="Phase 4" />
}
