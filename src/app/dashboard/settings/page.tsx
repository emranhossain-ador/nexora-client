import type { Metadata } from "next"

import { SettingsView } from "@/features/settings/components/settings-view"
import { getActiveOrganization, getCurrentMember, getCurrentUser, getTeam } from "@/services"
import { MEMBER_ROLES, type MemberRole } from "@/types/domain"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
  const [user, organization, member, team] = await Promise.all([getCurrentUser(), getActiveOrganization(), getCurrentMember(), getTeam()])
  const roleCounts = Object.fromEntries(MEMBER_ROLES.map((r) => [r, team.members.filter((m) => m.member.role === r).length])) as Record<MemberRole, number>
  return <SettingsView user={user} organization={organization} role={member.role} roleCounts={roleCounts} />
}
