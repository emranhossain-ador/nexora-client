import type { InvitationView, MemberView, UserSummary } from "@/types/views"

import { invitations, members, users } from "./mock/fixtures-core"
import { projects } from "./mock/fixtures-core"
import { tasks } from "./mock/fixtures-work"
import { alive, scoped } from "./mock/scope"

export async function getTeam(): Promise<{ members: MemberView[]; invitations: InvitationView[] }> {
  const orgTasks = alive(scoped(tasks))
  const orgProjects = alive(scoped(projects))
  const memberViews = scoped(members).map<MemberView>((member) => {
    const user = users.find((u) => u._id === member.userId)!
    const assigned = orgTasks.filter((t) => t.assigneeIds.includes(user._id))
    return {
      member,
      user,
      projectCount: orgProjects.filter((p) => p.memberIds.includes(user._id)).length,
      openTaskCount: assigned.filter((t) => t.status !== "done" && t.status !== "cancelled").length,
      completedTaskCount: assigned.filter((t) => t.status === "done").length,
    }
  })
  const invitationViews = scoped(invitations).map<InvitationView>((invitation) => {
    const inviter = users.find((u) => u._id === invitation.inviterId)
    const summary: UserSummary | null = inviter
      ? { _id: inviter._id, name: inviter.name, email: inviter.email, image: inviter.image }
      : null
    return { ...invitation, inviter: summary }
  })
  return { members: memberViews, invitations: invitationViews }
}
