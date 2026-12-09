import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Forgot password" }

export default function Page() {
  return <RoutePlaceholder title="Forgot password" phase="Phase 2" />
}
