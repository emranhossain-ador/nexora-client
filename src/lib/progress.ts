import type { Task } from "@/types/domain"
import type { TaskProgress } from "@/types/views"

/** Progress is derived from tasks, never stored (docs §4.9). Cancelled tasks don't count. */
export function progressOf(tasks: Pick<Task, "status">[]): TaskProgress {
  const countable = tasks.filter((t) => t.status !== "cancelled")
  const done = countable.filter((t) => t.status === "done").length
  const total = countable.length
  return { total, done, open: total - done, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}
