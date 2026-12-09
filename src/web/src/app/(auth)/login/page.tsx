import type { Metadata } from "next"

import { RoutePlaceholder } from "@/components/shared/route-placeholder"

export const metadata: Metadata = { title: "Sign in" }

export default function Page() {
  return <RoutePlaceholder title="Sign in" phase="Phase 2" />
}
