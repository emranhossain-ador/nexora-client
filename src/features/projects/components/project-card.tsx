import { CalendarClock, CheckCircle2 } from "lucide-react"
import Link from "next/link"

import { AvatarGroup } from "@/components/shared/avatar-group"
import { ProgressBar } from "@/components/shared/progress-bar"
import { ProjectStatusBadge } from "@/components/shared/status-badges"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { formatDate } from "@/lib/dates"
import { routes } from "@/lib/routes"
import { cn } from "@/lib/utils"
import type { ProjectView } from "@/types/views"

export function progressTone(project: ProjectView): "primary" | "success" | "warning" | "danger" {
  if (project.status === "completed") return "success"
  if (project.isOverdue) return "danger"
  if (project.status === "on_hold") return "warning"
  return "primary"
}

export function ProjectCard({ project }: { project: ProjectView }) {
  return (
    <Card className="group relative h-full gap-4 transition-all hover:-translate-y-px hover:shadow-md focus-within:ring-2 focus-within:ring-ring/50">
      <div className="flex items-start justify-between gap-3 px-5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="size-2.5 shrink-0 rounded-full" style={{ background: project.color ?? "var(--primary)" }} aria-hidden />
          <span className="truncate text-meta text-muted-foreground">{project.client?.name ?? "Internal project"}</span>
        </div>
        <ProjectStatusBadge status={project.status} />
      </div>
      <div className="space-y-1.5 px-5">
        <h3 className="flex flex-wrap items-center gap-2 text-card-title">
          {project.localOnly ? (
            <>
              {project.name}
              <Badge variant="warning">Demo · not saved</Badge>
            </>
          ) : (
            <Link href={routes.project(project.slug)} className="outline-none after:absolute after:inset-0 after:content-['']">
              {project.name}
            </Link>
          )}
        </h3>
        <p className="line-clamp-2 min-h-10 text-label font-normal text-muted-foreground">{project.description ?? "No description yet."}</p>
      </div>
      <div className="space-y-2 px-5">
        <div className="flex items-center justify-between text-meta text-muted-foreground">
          <span className="inline-flex items-center gap-1"><CheckCircle2 className="size-3.5" aria-hidden />{project.progress.done}/{project.progress.total} tasks</span>
          <span className="tabular font-medium text-foreground">{project.progress.percent}%</span>
        </div>
        <ProgressBar value={project.progress.percent} tone={progressTone(project)} label={`${project.name} progress`} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t px-5 pt-4">
        <AvatarGroup people={project.members} max={4} />
        <span className={cn("inline-flex items-center gap-1.5 text-meta", project.isOverdue ? "font-medium text-danger-soft-foreground" : "text-muted-foreground")}>
          <CalendarClock className="size-3.5" aria-hidden />
          {project.isOverdue ? "Overdue · " : "Due "}
          {formatDate(project.dueDate, "short")}
        </span>
      </div>
    </Card>
  )
}
