"use client"

import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { ReportsData } from "@/services/reports"

const tick = { fill: "var(--muted-foreground)", fontSize: 12 }
const grid = <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />


/** Single-line category tick: recharts' default wraps long project names onto two lines. */
function CategoryTick({ x, y, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  return (
    <text x={x} y={y} dy={4} textAnchor="end" fill="var(--muted-foreground)" fontSize={12}>
      {payload?.value}
    </text>
  )
}

const flowConfig = { completed: { label: "Completed", color: "var(--chart-3)" }, created: { label: "Created", color: "var(--chart-1)" } } satisfies ChartConfig

export function TaskFlowChart({ data }: { data: ReportsData["taskFlow"] }) {
  return (
    <ChartContainer config={flowConfig} className="h-[260px] w-full">
      <AreaChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
        {grid}
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={tick} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} tick={tick} width={44} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area type="monotone" dataKey="created" stroke="var(--color-created)" fill="var(--color-created)" fillOpacity={0.08} strokeWidth={2} />
        <Area type="monotone" dataKey="completed" stroke="var(--color-completed)" fill="var(--color-completed)" fillOpacity={0.14} strokeWidth={2} />
      </AreaChart>
    </ChartContainer>
  )
}

const growthConfig = { clients: { label: "Clients", color: "var(--chart-2)" } } satisfies ChartConfig

export function ClientGrowthChart({ data }: { data: ReportsData["clientGrowth"] }) {
  return (
    <ChartContainer config={growthConfig} className="h-[260px] w-full">
      <AreaChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
        {grid}
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={tick} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} tick={tick} width={44} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent hideLabel={false} valueFormatter={(v) => `${v} clients`} />} />
        <Area type="stepAfter" dataKey="clients" stroke="var(--color-clients)" fill="var(--color-clients)" fillOpacity={0.14} strokeWidth={2} />
      </AreaChart>
    </ChartContainer>
  )
}

const perfConfig = { progress: { label: "Work completed", color: "var(--chart-1)" }, timeElapsed: { label: "Time elapsed", color: "var(--chart-6)" } } satisfies ChartConfig

export function ProjectPerformanceChart({ data }: { data: ReportsData["projectPerformance"] }) {
  const rows = data.map((d) => ({ ...d, short: d.name.length > 22 ? d.name.slice(0, 21) + "…" : d.name }))
  return (
    <ChartContainer config={perfConfig} className="w-full" style={{ height: Math.max(220, rows.length * 62) }}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 36, left: 0, bottom: 0 }} barCategoryGap={14} barGap={3}>
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis dataKey="short" type="category" tickLine={false} axisLine={false} width={150} tick={<CategoryTick />} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent valueFormatter={(v) => `${v}%`} />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="progress" fill="var(--color-progress)" radius={4} barSize={10}>
          <LabelList dataKey="progress" position="right" formatter={(v: unknown) => `${v}%`} fill="var(--foreground)" fontSize={11} />
        </Bar>
        <Bar dataKey="timeElapsed" fill="var(--color-timeElapsed)" radius={4} barSize={10} />
      </BarChart>
    </ChartContainer>
  )
}

const teamConfig = { completed: { label: "Completed", color: "var(--chart-3)" }, inProgress: { label: "In progress / review", color: "var(--chart-1)" } } satisfies ChartConfig

export function TeamProductivityChart({ data }: { data: ReportsData["teamProductivity"] }) {
  return (
    <ChartContainer config={teamConfig} className="h-[280px] w-full">
      <BarChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
        {grid}
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={tick} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} tick={tick} width={44} allowDecimals={false} />
        <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.5 }} content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="completed" stackId="a" fill="var(--color-completed)" radius={[0, 0, 4, 4]} maxBarSize={36} />
        <Bar dataKey="inProgress" stackId="a" fill="var(--color-inProgress)" radius={[4, 4, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ChartContainer>
  )
}
