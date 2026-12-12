import { cn } from "@/lib/utils"

/** Nexora mark: a rounded tile with an abstract "N" built from two strokes. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs ring-1 ring-inset ring-white/15",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 18V6l12 12V6" />
      </svg>
    </span>
  )
}

export function Logo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {showName ? <span className="text-[1.0625rem] font-semibold tracking-tight">Nexora</span> : <span className="sr-only">Nexora</span>}
    </span>
  )
}
