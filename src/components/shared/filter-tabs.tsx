"use client"

import { cn } from "@/lib/utils"

export type FilterTabOption = { value: string; label: string; count?: number }

/** Horizontally scrollable pill filters (a single-select group, not tab panels). */
export function FilterTabs({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  options: FilterTabOption[]
  label: string
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn("-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0", className)}>
      <div className="flex w-max gap-1 rounded-lg bg-muted p-1">
        {options.map((o) => {
          const active = value === o.value
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-label whitespace-nowrap transition-colors sm:h-8",
                active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {o.label}
              {o.count !== undefined ? (
                <span className={cn("tabular rounded-full px-1.5 text-meta", active ? "bg-primary-soft text-primary-soft-foreground" : "bg-background/60")}>{o.count}</span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
