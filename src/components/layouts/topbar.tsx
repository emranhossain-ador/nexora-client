"use client"

import { Search } from "lucide-react"
import { Suspense, useEffect, useMemo, useState } from "react"

import { RouteBreadcrumbs } from "@/components/shared/route-breadcrumbs"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationsPopover } from "@/features/notifications/notifications-popover"
import type { MemberRole } from "@/types/domain"
import type { SearchItem, UserSummary } from "@/types/views"

import { QuickCreate, QuickCreateIcon } from "./quick-create"
import { SearchDialog } from "./search-dialog"
import { UserMenu } from "./user-menu"

export function Topbar({ user, role, searchItems }: { user: UserSummary; role: MemberRole; searchItems: SearchItem[] }) {
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // Detail pages show their real name in the breadcrumb (project name, invoice number...).
  const labels = useMemo(() => Object.fromEntries(searchItems.filter((i) => i.type !== "page" && i.type !== "task").map((i) => [i.href, i.title])), [searchItems])

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 sm:gap-3 sm:px-4">
      <SidebarTrigger className="-ml-1 size-9 sm:size-8" />
      <Separator orientation="vertical" className="hidden h-5 sm:block" />
      <div className="min-w-0 flex-1">
        <Suspense fallback={<div aria-hidden className="h-4 w-40 animate-pulse rounded bg-muted" />}>
          <RouteBreadcrumbs labels={labels} />
        </Suspense>
      </div>

      <Button
        variant="outline"
        onClick={() => setSearchOpen(true)}
        className="hidden h-9 w-56 justify-start gap-2 px-3 font-normal text-muted-foreground shadow-none lg:inline-flex xl:w-72"
        aria-label="Search"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-meta">Ctrl K</kbd>
      </Button>
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
        <Search className="size-[1.1rem]" />
      </Button>

      <NotificationsPopover />
      <ThemeToggle />
      <QuickCreate />
      <QuickCreateIcon />
      <UserMenu user={user} role={role} />

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} items={searchItems} />
    </header>
  )
}
