import type { Metadata } from "next"

import { ProjectsView } from "@/features/projects/components/projects-view"
import { getClients, getCurrentUser, getProjects } from "@/services"

export const metadata: Metadata = { title: "Projects" }

export default async function ProjectsPage() {
  const [projects, clients, user] = await Promise.all([getProjects(), getClients(), getCurrentUser()])
  return (
    <ProjectsView
      initialProjects={projects}
      clients={clients.filter((c) => c.status === "active").map((c) => ({ _id: c._id, name: c.name, companyName: c.companyName, status: c.status, currency: c.currency }))}
      currentUser={{ _id: user._id, name: user.name, email: user.email, image: user.image }}
    />
  )
}
