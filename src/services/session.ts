import { MOCK_ACTIVE_ORG_ID, MOCK_CURRENT_USER_ID } from "@/config/mock"
import type { Member, Organization, User } from "@/types/domain"
import type { OrganizationMembership } from "@/types/views"

import { members, organizations, users } from "./mock/fixtures-core"

export async function getCurrentUser(): Promise<User> {
  return users.find((u) => u._id === MOCK_CURRENT_USER_ID)!
}

export async function getActiveOrganization(): Promise<Organization> {
  return organizations.find((o) => o._id === MOCK_ACTIVE_ORG_ID)!
}

export async function getCurrentMember(): Promise<Member> {
  return members.find(
    (m) => m.organizationId === MOCK_ACTIVE_ORG_ID && m.userId === MOCK_CURRENT_USER_ID
  )!
}

/** Workspaces the current user belongs to (docs: member_user_idx). */
export async function getMemberships(): Promise<OrganizationMembership[]> {
  return members
    .filter((m) => m.userId === MOCK_CURRENT_USER_ID)
    .map((m) => ({
      organization: organizations.find((o) => o._id === m.organizationId)!,
      role: m.role,
    }))
}
