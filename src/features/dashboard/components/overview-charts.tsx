"use client"

import { Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatMinor } from "@/lib/money"
import { projectStatusTone } from "@/lib/status"
import type { MonthlyRevenue } from "@/services/dashboard"
import type { ProjectStatus } from "@/types/domain"

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 }

/** Single-line category tick: recharts' default wraps long project names onto two lines. */
function CategoryTick({ x, y, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  return (
    <text x={x} y={y} dy={4} textAnchor="end" fill="var(--muted-foreground)" fontSize={12}>
      {payload?.value}
    </text>
  )
}

const revenueConfig = {
  collectedMinor: { label: "Collected", color: "var(--chart-1)" },
  invoicedMinor: { label: "Invoiced", color: "var(--chart-2)" },
} satisfies ChartConfig

export function RevenueChart({ data, currency, height = 280 }: { data: MonthlyRevenue[]; currency: string; height?: number }) {
  return (
    <ChartContainer config={revenueConfig} className="w-full" style={{ height }}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={4}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} tickMargin={8} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={axisTick}
          width={48}
          tickFormatter={(v: number) => formatMinor(v, currency, { compact: true })}
        />
        <ChartTooltip
          cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          content={<ChartTooltipContent valueFormatter={(v) => formatMinor(Number(v), currency)} />}
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="collectedMinor" fill="var(--color-collectedMinor)" radius={[4, 4, 0, 0]} maxBarSize={28} />
        <Bar dataKey="invoicedMinor" fill="var(--color-invoicedMinor)" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ChartContainer>
  )
}

const statusColor: Record<ProjectStatus, string> = {
  active: "var(--chart-1)",
  planning: "var(--chart-6)",
  on_hold: "var(--chart-4)",
  completed: "var(--chart-3)",
  cancelled: "var(--chart-5)",
}

export function ProjectStatusChart({ data }: { data: { status: ProjectStatus; count: number }[] }) {
  const rows = data.filter((d) => d.count > 0).map((d) => ({ ...d, label: projectStatusTone[d.status].label, fill: statusColor[d.status] }))
  const total = rows.reduce((s, r) => s + r.count, 0)
  const config = Object.fromEntries(rows.map((r) => [r.status, { label: r.label, color: r.fill }])) satisfies ChartConfig
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
      <div className="relative">
        <ChartContainer config={config} className="aspect-square h-44 w-44">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="label" />} />
            <Pie data={rows} dataKey="count" nameKey="label" innerRadius={56} outerRadius={80} paddingAngle={3} strokeWidth={0} cornerRadius={4}>
              {rows.map((r) => (
                <Cell key={r.status} fill={r.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular text-2xl font-semibold tracking-tight">{total}</span>
          <span className="text-meta text-muted-foreground">projects</span>
        </div>
      </div>
      <ul className="grid w-full max-w-48 gap-2 text-label">
        {rows.map((r) => (
          <li key={r.status} className="flex items-center gap-2">
            <span className="size-2.5 rounded-[3px]" style={{ background: r.fill }} aria-hidden />
            <span className="flex-1 text-muted-foreground">{r.label}</span>
            <span className="tabular font-medium">{r.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const progressConfig = { percent: { label: "Complete", color: "var(--chart-1)" } } satisfies ChartConfig

export function ProjectProgressChart({ data }: { data: { name: string; percent: number }[] }) {
  const rows = data.map((d) => ({ ...d, short: d.name.length > 22 ? d.name.slice(0, 21) + "…" : d.name }))
  return (
    <ChartContainer config={progressConfig} className="w-full" style={{ height: Math.max(180, rows.length * 44) }}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 40, left: 0, bottom: 0 }} barCategoryGap={10}>
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis dataKey="short" type="category" tickLine={false} axisLine={false} width={156} tick={<CategoryTick />} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel valueFormatter={(v) => `${v}% complete`} />} />
        <Bar dataKey="percent" fill="var(--color-percent)" radius={4} background={{ fill: "var(--muted)", radius: 4 }} barSize={14}>
          <LabelList dataKey="percent" position="right" formatter={(v: unknown) => `${v}%`} fill="var(--foreground)" fontSize={12} />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
