import type { TaskView, UserSummary } from "@/types/views"

import { projects, users } from "./mock/fixtures-core"
import { tasks } from "./mock/fixtures-work"
import { alive, scoped } from "./mock/scope"

export async function getTasks(): Promise<TaskView[]> {
  return alive(scoped(tasks))
    .map((task) => {
      const project = projects.find((p) => p._id === task.projectId)!
      return {
        ...task,
        project: { _id: project._id, name: project.name, slug: project.slug, color: project.color },
        assignees: task.assigneeIds
          .map((id) => users.find((u) => u._id === id))
          .filter((u): u is NonNullable<typeof u> => !!u)
          .map<UserSummary>((u) => ({ _id: u._id, name: u.name, email: u.email, image: u.image })),
      }
    })
    .sort((a, b) => a.position - b.position)
}

export type TaskFormOptions = {
  projects: { _id: string; name: string; slug: string; color: string | null }[]
  assignees: UserSummary[]
}

export async function getTaskFormOptions(): Promise<TaskFormOptions> {
  return {
    projects: alive(scoped(projects))
      .filter((p) => p.status !== "cancelled" && p.status !== "completed")
      .map((p) => ({ _id: p._id, name: p.name, slug: p.slug, color: p.color })),
    assignees: users
      .filter((u) => u.status === "active")
      .map((u) => ({ _id: u._id, name: u.name, email: u.email, image: u.image })),
  }
}
