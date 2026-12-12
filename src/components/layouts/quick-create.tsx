"use client"

import { CheckSquare, FolderKanban, Plus, Receipt, Users } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { routes } from "@/lib/routes"

/** Each entry opens the matching page with its create dialog already open (?new=1). */
const items = [
  { label: "New project", href: routes.projects, icon: FolderKanban },
  { label: "New task", href: routes.tasks, icon: CheckSquare },
  { label: "New client", href: routes.clients, icon: Users },
  { label: "New invoice", href: routes.invoices, icon: Receipt },
]

export function QuickCreate() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="hidden sm:inline-flex">
          <Plus /> New
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-meta font-medium text-muted-foreground">Create</DropdownMenuLabel>
        {items.map(({ label, href, icon: Icon }) => (
          <DropdownMenuItem key={label} asChild>
            <Link href={`${href}?new=1`}><Icon /> {label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Compact version for small screens, where the labelled button is hidden. */
export function QuickCreateIcon() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" className="sm:hidden" aria-label="Create new">
          <Plus />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {items.map(({ label, href, icon: Icon }) => (
          <DropdownMenuItem key={label} asChild>
            <Link href={`${href}?new=1`}><Icon /> {label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
