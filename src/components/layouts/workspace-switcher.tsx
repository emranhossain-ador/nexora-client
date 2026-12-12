"use client"

import { Check, ChevronsUpDown } from "lucide-react"
import { toast } from "sonner"

import { CompanyAvatar } from "@/components/shared/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { roleLabel } from "@/lib/status"
import type { OrganizationMembership } from "@/types/views"

export function WorkspaceSwitcher({ memberships, activeId }: { memberships: OrganizationMembership[]; activeId: string }) {
  const { isMobile } = useSidebar()
  const active = memberships.find((m) => m.organization._id === activeId)!.organization

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" tooltip={active.name} className="data-[state=open]:bg-sidebar-accent">
              <CompanyAvatar name={active.name} size="md" />
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate text-label font-semibold">{active.name}</span>
                <span className="truncate text-meta text-muted-foreground capitalize">{active.plan} plan</span>
              </span>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64" align="start" side={isMobile ? "bottom" : "right"} sideOffset={8}>
            <DropdownMenuLabel className="text-meta font-medium text-muted-foreground">Workspaces</DropdownMenuLabel>
            {memberships.map(({ organization, role }) => (
              <DropdownMenuItem
                key={organization._id}
                onSelect={() => {
                  if (organization._id !== activeId) {
                    toast.info(`Switching to ${organization.name} isn't connected yet`, {
                      description: "This demo always shows the Northstar Studio workspace.",
                    })
                  }
                }}
                className="gap-2.5 py-2"
              >
                <CompanyAvatar name={organization.name} size="sm" />
                <span className="grid flex-1 leading-tight">
                  <span className="truncate text-label font-medium">{organization.name}</span>
                  <span className="text-meta text-muted-foreground">{roleLabel[role]}</span>
                </span>
                {organization._id === activeId ? <Check className="size-4 text-primary" /> : (
                  <Badge variant="secondary" className="capitalize">{organization.plan}</Badge>
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <p className="px-2 py-1.5 text-meta text-muted-foreground">Your workspaces come from your memberships.</p>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
