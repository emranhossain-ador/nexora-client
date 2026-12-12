import { cn } from "@/lib/utils"

const tones = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
} as const

export function ProgressBar({
  value,
  tone = "primary",
  size = "md",
  label,
  className,
}: {
  value: number
  tone?: keyof typeof tones
  size?: "sm" | "md"
  /** Accessible name, e.g. "Project progress". */
  label: string
  className?: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn("w-full overflow-hidden rounded-full bg-muted", size === "sm" ? "h-1.5" : "h-2", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500", tones[tone])} style={{ width: `${clamped}%` }} />
    </div>
  )
}
