"use client"

import { CheckSquare, FolderKanban, LayoutDashboard, Receipt, Search, Users, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useRef, useState } from "react"

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { SearchItem } from "@/types/views"

const groupMeta: Record<SearchItem["type"], { label: string; icon: LucideIcon }> = {
  page: { label: "Pages", icon: LayoutDashboard },
  project: { label: "Projects", icon: FolderKanban },
  client: { label: "Clients", icon: Users },
  invoice: { label: "Invoices", icon: Receipt },
  task: { label: "Tasks", icon: CheckSquare },
}
const groupOrder: SearchItem["type"][] = ["page", "project", "client", "invoice", "task"]

/** Command-style search over mock data. Arrow keys move between results, Enter opens the first. */
export function SearchDialog({ open, onOpenChange, items }: { open: boolean; onOpenChange: (open: boolean) => void; items: SearchItem[] }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const listRef = useRef<HTMLDivElement>(null)

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = q
      ? items.filter((i) => `${i.title} ${i.subtitle}`.toLowerCase().includes(q))
      : items.filter((i) => i.type === "page")
    return groupOrder
      .map((type) => ({ type, rows: matches.filter((i) => i.type === type).slice(0, q ? 5 : 9) }))
      .filter((g) => g.rows.length > 0)
  }, [items, query])

  const firstHref = groups[0]?.rows[0]?.href

  function close(next: boolean) {
    onOpenChange(next)
    if (!next) setQuery("")
  }

  function focusLink(direction: 1 | -1, from: Element | null) {
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])
    if (links.length === 0) return
    const index = from ? links.indexOf(from as HTMLAnchorElement) : -1
    const next = links[Math.min(links.length - 1, Math.max(0, index + direction))]
    next?.focus()
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="top-[12%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Search projects, tasks, clients, invoices and pages.</DialogDescription>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, tasks, clients, invoices…"
            aria-label="Search"
            className="h-12 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                focusLink(1, null)
              }
              if (e.key === "Enter" && firstHref) {
                router.push(firstHref)
                close(false)
              }
            }}
          />
          <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 font-mono text-meta text-muted-foreground sm:block">Esc</kbd>
        </div>
        <div
          ref={listRef}
          className="max-h-[min(24rem,60svh)] overflow-y-auto p-2"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              focusLink(1, document.activeElement)
            }
            if (e.key === "ArrowUp") {
              e.preventDefault()
              focusLink(-1, document.activeElement)
            }
          }}
        >
          {groups.length === 0 ? (
            <p className="px-3 py-10 text-center text-label text-muted-foreground">No results for “{query}”.</p>
          ) : (
            groups.map((g) => {
              const Icon = groupMeta[g.type].icon
              return (
                <section key={g.type} aria-label={groupMeta[g.type].label} className="mb-1">
                  <h3 className="px-2 py-1.5 text-meta font-medium text-muted-foreground">{groupMeta[g.type].label}</h3>
                  <ul>
                    {g.rows.map((row) => (
                      <li key={row.id}>
                        <Link
                          href={row.href}
                          onClick={() => close(false)}
                          className="flex items-center gap-3 rounded-md px-2 py-2 text-left outline-none focus-visible:bg-accent hover:bg-accent"
                        >
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                            <Icon className="size-4" aria-hidden />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-label font-medium">{row.title}</span>
                            <span className="block truncate text-meta text-muted-foreground">{row.subtitle}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
