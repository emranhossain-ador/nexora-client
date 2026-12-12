import { AlertTriangle, CheckSquare, ChevronRight, FolderKanban } from "lucide-react"
import Link from "next/link"

import { ActivityFeed } from "@/components/shared/activity-feed"
import { ChartCard } from "@/components/shared/chart-card"
import { ProgressBar } from "@/components/shared/progress-bar"
import { PriorityBadge, ProjectStatusBadge } from "@/components/shared/status-badges"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/dates"
import { routes } from "@/lib/routes"
import { taskStatusTone } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { OverviewData } from "@/services/dashboard"

function dueLabel(daysLeft: number): { text: string; tone: string } {
  if (daysLeft < 0) return { text: `${Math.abs(daysLeft)}d overdue`, tone: "text-danger-soft-foreground" }
  if (daysLeft === 0) return { text: "Due today", tone: "text-warning-soft-foreground" }
  if (daysLeft === 1) return { text: "Tomorrow", tone: "text-warning-soft-foreground" }
  return { text: `In ${daysLeft} days`, tone: "text-muted-foreground" }
}

export function RecentProjects({ projects }: { projects: OverviewData["recentProjects"] }) {
  return (
    <ChartCard
      title="Recent projects"
      description="Most recently updated"
      action={<Button asChild variant="ghost" size="sm" className="-mr-2"><Link href={routes.projects}>View all <ChevronRight /></Link></Button>}
    >
      <ul className="-mx-2 divide-y">
        {projects.map((p) => (
          <li key={p._id}>
            <Link href={routes.project(p.slug)} className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-accent">
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: p.color ?? "var(--primary)" }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-label font-medium">{p.name}</span>
                <span className="block truncate text-meta text-muted-foreground">{p.client?.name ?? "Internal"} · Due {formatDate(p.dueDate, "short")}</span>
              </span>
              <span className="hidden w-28 shrink-0 sm:block">
                <ProgressBar value={p.progress.percent} size="sm" label={`${p.name} progress`} />
                <span className="tabular mt-1 block text-right text-meta text-muted-foreground">{p.progress.percent}%</span>
              </span>
              <ProjectStatusBadge status={p.status} />
            </Link>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}

export function UpcomingDeadlines({ items }: { items: OverviewData["deadlines"] }) {
  return (
    <ChartCard title="Upcoming deadlines" description="Tasks and projects due soon">
      {items.length === 0 ? (
        <p className="py-6 text-center text-label text-muted-foreground">Nothing due in the next two weeks.</p>
      ) : (
        <ul className="-mx-2 divide-y">
          {items.map((d) => {
            const due = dueLabel(d.daysLeft)
            const Icon = d.type === "project" ? FolderKanban : CheckSquare
            return (
              <li key={`${d.type}-${d.id}`}>
                <Link href={d.href} className="flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent">
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-label font-medium">{d.title}</span>
                    <span className="block truncate text-meta text-muted-foreground">{d.context}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className={cn("block text-meta font-medium", due.tone)}>{due.text}</span>
                    {d.priority ? <span className="mt-1 inline-block"><PriorityBadge priority={d.priority} /></span> : null}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </ChartCard>
  )
}

const segmentColor: Record<string, string> = {
  todo: "bg-chart-6",
  in_progress: "bg-chart-1",
  in_review: "bg-chart-4",
  blocked: "bg-chart-5",
  done: "bg-chart-3",
}

export function TaskSummaryCard({ summary, totals }: { summary: OverviewData["taskSummary"]; totals: OverviewData["taskTotals"] }) {
  const total = summary.reduce((s, r) => s + r.count, 0)
  return (
    <ChartCard title="Task summary" description={`${total} tasks across all projects`}>
      <div className="space-y-5">
        <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" role="img" aria-label="Task distribution by status">
          {summary.filter((s) => s.count > 0).map((s) => (
            <span key={s.status} className={segmentColor[s.status]} style={{ width: `${(s.count / total) * 100}%` }} />
          ))}
        </div>
        <ul className="grid gap-2.5">
          {summary.map((s) => (
            <li key={s.status} className="flex items-center gap-2 text-label">
              <span className={cn("size-2.5 rounded-[3px]", segmentColor[s.status])} aria-hidden />
              <span className="flex-1 text-muted-foreground">{taskStatusTone[s.status].label}</span>
              <span className="tabular font-medium">{s.count}</span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-3 gap-2 border-t pt-4 text-center">
          <div><p className="tabular text-lg font-semibold">{totals.open}</p><p className="text-meta text-muted-foreground">Open</p></div>
          <div><p className="tabular text-lg font-semibold text-warning-soft-foreground">{totals.dueThisWeek}</p><p className="text-meta text-muted-foreground">Due this week</p></div>
          <div><p className={cn("tabular text-lg font-semibold", totals.overdue > 0 && "text-danger-soft-foreground")}>{totals.overdue}</p><p className="text-meta text-muted-foreground">Overdue</p></div>
        </div>
      </div>
    </ChartCard>
  )
}

export function TeamPerformance({ rows }: { rows: OverviewData["teamPerformance"] }) {
  const max = Math.max(1, ...rows.map((r) => r.completed))
  return (
    <ChartCard
      title="Team performance"
      description="Completed tasks by member"
      action={<Button asChild variant="ghost" size="sm" className="-mr-2"><Link href={routes.team}>Team <ChevronRight /></Link></Button>}
    >
      <ul className="space-y-4">
        {rows.map((r) => (
          <li key={r.user._id} className="flex items-center gap-3">
            <UserAvatar name={r.user.name} image={r.user.image} size="md" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-label font-medium">{r.user.name}</span>
                <span className="flex items-center gap-2 text-meta text-muted-foreground">
                  {r.overdue > 0 ? <Badge variant="danger"><AlertTriangle />{r.overdue} overdue</Badge> : null}
                  <span className="tabular"><span className="font-medium text-foreground">{r.completed}</span> done · {r.inProgress} active</span>
                </span>
              </div>
              <ProgressBar value={(r.completed / max) * 100} size="sm" tone="success" label={`${r.user.name} completed tasks`} />
            </div>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}

export function RecentActivity({ items }: { items: OverviewData["activity"] }) {
  return (
    <ChartCard title="Recent activity" description="What happened across the workspace">
      <ActivityFeed items={items} />
    </ChartCard>
  )
}
