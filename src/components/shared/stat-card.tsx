import type { LucideIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const tones = {
  primary: "bg-primary-soft text-primary-soft-foreground",
  success: "bg-success-soft text-success-soft-foreground",
  warning: "bg-warning-soft text-warning-soft-foreground",
  danger: "bg-danger-soft text-danger-soft-foreground",
  neutral: "bg-muted text-muted-foreground",
} as const

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "primary",
  className,
}: {
  label: string
  value: React.ReactNode
  icon?: LucideIcon
  hint?: React.ReactNode
  tone?: keyof typeof tones
  className?: string
}) {
  return (
    <Card className={cn("gap-3 py-4", className)}>
      <div className="flex items-start justify-between gap-3 px-4">
        <p className="text-label text-muted-foreground">{label}</p>
        {Icon ? (
          <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-lg", tones[tone])}>
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
      </div>
      <div className="space-y-1 px-4">
        <p className="tabular text-[1.625rem] leading-8 font-semibold tracking-tight">{value}</p>
        {hint ? <p className="text-meta text-muted-foreground">{hint}</p> : null}
      </div>
    </Card>
  )
}
