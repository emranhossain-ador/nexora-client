"use client"

import { CreditCard, LogOut, Settings, User } from "lucide-react"
import Link from "next/link"

import { UserAvatar } from "@/components/shared/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { routes } from "@/lib/routes"
import { roleLabel } from "@/lib/status"
import type { MemberRole } from "@/types/domain"
import type { UserSummary } from "@/types/views"

export function UserMenu({ user, role }: { user: UserSummary; role: MemberRole }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="Open profile menu" className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <UserAvatar name={user.name} image={user.image} size="md" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-label font-medium">{user.name}</p>
          <p className="truncate text-meta text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-meta text-muted-foreground">{roleLabel[role]} · Northstar Studio</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={`${routes.settings}?tab=profile`}><User /> Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`${routes.settings}?tab=general`}><Settings /> Settings</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`${routes.settings}?tab=billing`}><CreditCard /> Billing</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild variant="destructive">
          <Link href={routes.login}><LogOut /> Log out</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
