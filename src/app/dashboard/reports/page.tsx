import type { Metadata } from "next"

import { ReportsView } from "@/features/reports/components/reports-view"
import { getReports } from "@/services"

export const metadata: Metadata = { title: "Reports & Analytics" }

export default async function ReportsPage() {
  return <ReportsView data={await getReports()} />
}
