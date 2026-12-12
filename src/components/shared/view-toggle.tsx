"use client"

import { LayoutGrid, List } from "lucide-react"

import { cn } from "@/lib/utils"

export type ViewMode = "grid" | "list"

export function ViewToggle({ value, onChange, className }: { value: ViewMode; onChange: (v: ViewMode) => void; className?: string }) {
  const items = [
    { mode: "grid" as const, label: "Grid view", icon: LayoutGrid },
    { mode: "list" as const, label: "List view", icon: List },
  ]
  return (
    <div role="group" aria-label="Change view" className={cn("inline-flex rounded-md border bg-card p-0.5 shadow-xs", className)}>
      {items.map(({ mode, label, icon: Icon }) => (
        <button
          key={mode}
          type="button"
          aria-label={label}
          aria-pressed={value === mode}
          onClick={() => onChange(mode)}
          className={cn(
            "inline-flex size-9 items-center justify-center rounded-[5px] text-muted-foreground transition-colors sm:size-8",
            value === mode ? "bg-primary-soft text-primary-soft-foreground" : "hover:bg-accent hover:text-foreground"
          )}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  )
}
