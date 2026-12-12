"use client"

import { LifeBuoy, Mail } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

const shortcuts = [
  { keys: ["Ctrl / ⌘", "K"], action: "Open search" },
  { keys: ["Ctrl / ⌘", "B"], action: "Collapse or expand the sidebar" },
  { keys: ["Esc"], action: "Close dialogs and menus" },
  { keys: ["Tab"], action: "Move between controls" },
]

export function HelpDialog() {
  return (
    <Dialog>
      <SidebarMenuItem>
        <DialogTrigger asChild>
          <SidebarMenuButton tooltip="Help & Support" className="text-sidebar-foreground">
            <LifeBuoy />
            <span>Help &amp; Support</span>
          </SidebarMenuButton>
        </DialogTrigger>
      </SidebarMenuItem>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Help &amp; Support</DialogTitle>
          <DialogDescription>Keyboard shortcuts and how to reach the team.</DialogDescription>
        </DialogHeader>
        <dl className="divide-y rounded-lg border">
          {shortcuts.map((s) => (
            <div key={s.action} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <dt className="text-label text-muted-foreground">{s.action}</dt>
              <dd className="flex gap-1">
                {s.keys.map((k) => (
                  <kbd key={k} className="rounded border bg-muted px-1.5 py-0.5 font-mono text-meta">{k}</kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <Button asChild variant="outline" className="w-full">
          <a href="mailto:support@nexora.app"><Mail /> Email support@nexora.app</a>
        </Button>
      </DialogContent>
    </Dialog>
  )
}
