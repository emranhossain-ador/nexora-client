"use client"

import { BadgeCheck, CircleDollarSign, Gauge, ListChecks, Users } from "lucide-react"
import { useMemo, useState } from "react"

import { ChartCard } from "@/components/shared/chart-card"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { ProgressBar } from "@/components/shared/progress-bar"
import { StatCard } from "@/components/shared/stat-card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RevenueChart } from "@/features/dashboard/components/overview-charts"
import { formatMinor } from "@/lib/money"
import { RANGE_OPTIONS, type RangeKey, type ReportsData, type ScheduleHealth } from "@/services/reports"

import { ClientGrowthChart, ProjectPerformanceChart, TaskFlowChart, TeamProductivityChart } from "./report-charts"

const health: Record<ScheduleHealth, { label: string; variant: "success" | "warning" | "danger"; tone: "success" | "warning" | "danger" }> = {
  on_track: { label: "On track", variant: "success", tone: "success" },
  at_risk: { label: "At risk", variant: "warning", tone: "warning" },
  behind: { label: "Behind", variant: "danger", tone: "danger" },
}

export function ReportsView({ data }: { data: ReportsData }) {
  const [range, setRange] = useState<RangeKey>("6m")
  const months = RANGE_OPTIONS.find((r) => r.value === range)!.months
  const label = RANGE_OPTIONS.find((r) => r.value === range)!.label.toLowerCase()

  const view = useMemo(() => {
    const revenue = data.revenue.slice(-months)
    const taskFlow = data.taskFlow.slice(-months)
    const clientGrowth = data.clientGrowth.slice(-months)
    const collected = revenue.reduce((s, r) => s + r.collectedMinor, 0)
    const invoiced = revenue.reduce((s, r) => s + r.invoicedMinor, 0)
    return {
      revenue, taskFlow, clientGrowth, collected, invoiced,
      rate: invoiced === 0 ? 0 : Math.round((collected / invoiced) * 100),
      completed: taskFlow.reduce((s, t) => s + t.completed, 0),
      newClients: clientGrowth[clientGrowth.length - 1].clients - (data.clientGrowth[data.clientGrowth.length - months - 1]?.clients ?? 0),
      avg: Math.round(collected / months),
    }
  }, [data, months])

  return (
    <PageContainer>
      <PageHeader
        title="Reports & analytics"
        description="Revenue, delivery and team performance across the workspace."
        actions={
          <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
            <SelectTrigger aria-label="Date range" className="w-full min-w-44 sm:w-auto"><SelectValue /></SelectTrigger>
            <SelectContent align="end">{RANGE_OPTIONS.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
          </Select>
        }
      />

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Revenue collected" value={formatMinor(view.collected, data.currency, { compact: true })} icon={CircleDollarSign} tone="success" hint={`${formatMinor(view.avg, data.currency, { compact: true })} per month`} />
        <StatCard label="Collection rate" value={`${view.rate}%`} icon={Gauge} hint={`of ${formatMinor(view.invoiced, data.currency, { compact: true })} invoiced`} />
        <StatCard label="Tasks completed" value={view.completed} icon={ListChecks} tone="warning" hint={`in the ${label}`} />
        <StatCard label="New clients" value={`+${view.newClients}`} icon={Users} tone="neutral" hint={`${view.clientGrowth[view.clientGrowth.length - 1].clients} clients in total`} />
      </section>

      <p className="-mt-3 text-meta text-muted-foreground">Earlier months use sample history; recent months are calculated from the demo invoices and tasks.</p>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <ChartCard title="Revenue analytics" description={`Collected vs invoiced, ${label}`} className="xl:col-span-2">
          <RevenueChart data={view.revenue} currency={data.currency} height={300} />
        </ChartCard>
        <ChartCard title="Client growth" description="Total clients over time"><ClientGrowthChart data={view.clientGrowth} /></ChartCard>
      </div>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-2">
        <ChartCard title="Task completion" description={`Created vs completed, ${label}`}><TaskFlowChart data={view.taskFlow} /></ChartCard>
        <ChartCard title="Team productivity" description="Completed and in-flight tasks per person"><TeamProductivityChart data={data.teamProductivity} /></ChartCard>
      </div>

      <div className="grid gap-4 lg:gap-6 xl:grid-cols-3">
        <ChartCard title="Project performance" description="Work completed compared with time elapsed" className="xl:col-span-2">
          <ProjectPerformanceChart data={data.projectPerformance} />
        </ChartCard>
        <ChartCard title="Schedule health" description="Active projects against their deadlines">
          <ul className="space-y-4">
            {data.projectPerformance.map((p) => (
              <li key={p.slug} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2"><span className="truncate text-label font-medium">{p.name}</span><Badge variant={health[p.health].variant}>{health[p.health].label}</Badge></div>
                <ProgressBar value={p.progress} tone={health[p.health].tone} size="sm" label={`${p.name} progress`} />
                <p className="text-meta text-muted-foreground">{p.progress}% done · {p.timeElapsed}% of time used</p>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      <ChartCard title="Team output" description="Estimated hours on completed tasks">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {data.teamProductivity.slice(0, 8).map((t) => (
            <li key={t.name} className="flex items-center gap-3 rounded-lg border bg-card p-3">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground"><BadgeCheck className="size-4" aria-hidden /></span>
              <span className="min-w-0"><span className="block truncate text-label font-medium">{t.name}</span><span className="text-meta text-muted-foreground">{t.completed} tasks · {t.hours}h</span></span>
            </li>
          ))}
        </ul>
      </ChartCard>
    </PageContainer>
  )
}
