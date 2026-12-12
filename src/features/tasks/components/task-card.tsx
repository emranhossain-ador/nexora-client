import { CalendarClock, ListChecks } from "lucide-react"

import { AvatarGroup } from "@/components/shared/avatar-group"
import { PriorityBadge } from "@/components/shared/status-badges"
import { daysFromNow, formatDate } from "@/lib/dates"
import { cn } from "@/lib/utils"
import type { TaskView } from "@/types/views"

export function dueTone(task: Pick<TaskView, "dueDate" | "status">): "overdue" | "soon" | "normal" {
  if (!task.dueDate || task.status === "done" || task.status === "cancelled") return "normal"
  const d = daysFromNow(task.dueDate)
  return d < 0 ? "overdue" : d <= 2 ? "soon" : "normal"
}

/** Presentational card body, shared by the board, the drag overlay and the blocked lane. */
export function TaskCardBody({ task, className }: { task: TaskView; className?: string }) {
  const tone = dueTone(task)
  const checklistDone = task.checklist.filter((c) => c.done).length
  return (
    <div className={cn("flex flex-col gap-3 rounded-lg border bg-card p-3.5 text-left shadow-xs", className)}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-label leading-snug font-medium", task.status === "done" && "text-muted-foreground line-through")}>{task.title}</p>
      </div>
      <div className="flex items-center gap-1.5 text-meta text-muted-foreground">
        <span className="size-2 shrink-0 rounded-full" style={{ background: task.project.color ?? "var(--primary)" }} aria-hidden />
        <span className="truncate">{task.project.name}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        {task.tags.slice(0, 2).map((t) => (
          <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-meta text-muted-foreground">{t}</span>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <AvatarGroup people={task.assignees} max={3} size="sm" />
        <div className="flex items-center gap-2.5 text-meta text-muted-foreground">
          {task.checklist.length > 0 ? (
            <span className="inline-flex items-center gap-1"><ListChecks className="size-3.5" aria-hidden />{checklistDone}/{task.checklist.length}</span>
          ) : null}
          {task.dueDate ? (
            <span className={cn("inline-flex items-center gap-1", tone === "overdue" && "font-medium text-danger-soft-foreground", tone === "soon" && "font-medium text-warning-soft-foreground")}>
              <CalendarClock className="size-3.5" aria-hidden />
              {formatDate(task.dueDate, "short")}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
