import type { Metadata } from "next"

import { TasksView } from "@/features/tasks/components/tasks-view"
import { getCurrentUser, getTaskFormOptions, getTasks } from "@/services"

export const metadata: Metadata = { title: "Tasks" }

export default async function TasksPage() {
  const [tasks, options, user] = await Promise.all([getTasks(), getTaskFormOptions(), getCurrentUser()])
  return <TasksView initialTasks={tasks} options={options} currentUser={{ _id: user._id, name: user.name, email: user.email, image: user.image }} />
}
