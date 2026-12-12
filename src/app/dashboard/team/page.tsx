import type { Metadata } from "next"

import { TeamView } from "@/features/team/components/team-view"
import { getCurrentMember, getCurrentUser, getProjects, getTeam } from "@/services"

export const metadata: Metadata = { title: "Team Members" }

export default async function TeamPage() {
  const [team, projects, user, me] = await Promise.all([getTeam(), getProjects(), getCurrentUser(), getCurrentMember()])
  return (
    <TeamView
      initialMembers={team.members}
      initialInvitations={team.invitations}
      projects={projects.map((p) => ({ _id: p._id, name: p.name, slug: p.slug, color: p.color, memberIds: p.memberIds }))}
      currentUser={{ _id: user._id, name: user.name, email: user.email, image: user.image }}
      currentRole={me.role}
    />
  )
}
