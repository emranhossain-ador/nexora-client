import { CheckSquare, CircleDollarSign, FolderKanban, FolderOpen, Hourglass, TriangleAlert, Users } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { ChartCard } from "@/components/shared/chart-card"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { MOCK_NOW_ISO } from "@/config/mock"
import {
  ProjectProgressChart,
  ProjectStatusChart,
  RevenueChart,
} from "@/features/dashboard/components/overview-charts"
import {
  RecentActivity,
  RecentProjects,
  TaskSummaryCard,
  TeamPerformance,
  UpcomingDeadlines,
} from "@/features/dashboard/components/overview-sections"
import { formatDate, greeting } from "@/lib/dates"
import { formatMinor } from "@/lib/money"
import { routes } from "@/lib/routes"
import { getCurrentUser, getOverview } from "@/services"

export const metadata: Metadata = { title: "Overview" }

export default async function OverviewPage() {
  const [data, user] = await Promise.all([getOverview(), getCurrentUser()])
  const { stats, finance, currency } = data

  return (
    <PageContainer>
      <PageHeader
        eyebrow={formatDate(MOCK_NOW_ISO, "long")}
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={`You have ${data.taskTotals.dueThisWeek} tasks due this week and ${finance.overdueCount} overdue ${finance.overdueCount === 1 ? "invoice" : "invoices"} to follow up.`}
        actions={
          <>
            <Button asChild variant="outline"><Link href={routes.reports}>View reports</Link></Button>
            <Button asChild><Link href={`${routes.projects}?new=1`}>New project</Link></Button>
          </>
        }
      />

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total projects" value={stats.totalProjects} icon={FolderKanban} hint={`${stats.newProjects30d} created in the last 30 days`} />
        <StatCard label="Active projects" value={stats.activeProjects} icon={FolderOpen} tone="success" hint="Currently in delivery" />
        <StatCard label="Completed tasks" value={stats.completedTasks} icon={CheckSquare} tone="success" hint={`${stats.completedTasks30d} in the last 30 days`} />
        <StatCard label="Total clients" value={stats.totalClients} icon={Users} tone="warning" hint={`${stats.activeClients} active`} />
      </section>

      <section aria-label="Finance" className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected this month" value={formatMinor(finance.collectedThisMonthMinor, currency)} icon={CircleDollarSign} tone="success" hint="Payments received in December" />
        <StatCard label="Outstanding" value={formatMinor(finance.outstandingMinor, currency)} icon={Hourglass} tone="primary" hint="Sent, viewed and overdue invoices" />
        <StatCard label="Overdue" value={formatMinor(finance.overdueMinor, currency)} icon={TriangleAlert} tone="danger" hint={`${finance.overdueCount} ${finance.overdueCount === 1 ? "invoice" : "invoices"} past due`} />
      </section>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <ChartCard title="Revenue overview" description="Collected vs invoiced, last 6 months" className="xl:col-span-2">
          <RevenueChart data={data.revenue} currency={currency} />
        </ChartCard>
        <ChartCard title="Projects by status" description="Across the whole workspace">
          <ProjectStatusChart data={data.projectsByStatus} />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <ChartCard title="Project progress" description="Active projects, by share of tasks completed" className="xl:col-span-2">
          <ProjectProgressChart data={data.progressProjects.map((p) => ({ name: p.name, percent: p.progress.percent }))} />
        </ChartCard>
        <TaskSummaryCard summary={data.taskSummary} totals={data.taskTotals} />
      </div>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2"><RecentProjects projects={data.recentProjects} /></div>
        <UpcomingDeadlines items={data.deadlines} />
      </div>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2"><TeamPerformance rows={data.teamPerformance} /></div>
        <RecentActivity items={data.activity} />
      </div>
    </PageContainer>
  )
}
