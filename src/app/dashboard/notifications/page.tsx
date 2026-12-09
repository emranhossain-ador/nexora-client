import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Notifications" }

export default function Page() {
  return <RoutePlaceholder title="Notifications" phase="Phase 6" />
}
