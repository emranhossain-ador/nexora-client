import { AvatarGroup } from "@/components/shared/avatar-group"
import { LogoMark } from "@/components/shared/logo"
import { ProgressBar } from "@/components/shared/progress-bar"
import { cn } from "@/lib/utils"

const people = [
  { _id: "1", name: "Amelia Hart" }, { _id: "2", name: "Daniel Okafor" }, { _id: "3", name: "Priya Nair" }, { _id: "4", name: "Sofia Rossi" },
]
const bars = [44, 58, 49, 71, 64, 92]
const projects = [
  { name: "Brightwave Brand Refresh", client: "Brightwave Media", pct: 43, tone: "primary" as const },
  { name: "Helix Customer Portal", client: "Helix Robotics", pct: 17, tone: "primary" as const },
  { name: "Atlas Patient Intake App", client: "Atlas Health", pct: 100, tone: "success" as const },
]

/** A static, decorative miniature of the dashboard. Not interactive. */
export function ProductPreview({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("overflow-hidden rounded-2xl border bg-card shadow-lg ring-1 ring-black/5 dark:ring-white/5", className)}>
      <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-destructive/60" /><span className="size-2.5 rounded-full bg-warning/70" /><span className="size-2.5 rounded-full bg-success/70" />
        <span className="mx-auto hidden rounded-md bg-background px-3 py-1 text-meta text-muted-foreground sm:block">app.nexora.dev/dashboard/overview</span>
      </div>
      <div className="grid grid-cols-[3.25rem_1fr] sm:grid-cols-[11rem_1fr]">
        <div className="space-y-1.5 border-r bg-sidebar p-2.5 sm:p-3">
          <div className="mb-3 flex items-center gap-2 px-1"><LogoMark className="size-6" /><span className="hidden text-label font-semibold sm:block">Nexora</span></div>
          {["Overview", "Projects", "Tasks", "Clients", "Invoices", "Reports"].map((l, i) => (
            <div key={l} className={cn("flex h-8 items-center gap-2 rounded-md px-2 text-meta", i === 0 ? "bg-primary-soft font-medium text-primary-soft-foreground" : "text-muted-foreground")}>
              <span className={cn("size-3.5 shrink-0 rounded-[4px]", i === 0 ? "bg-primary" : "bg-muted-foreground/30")} /><span className="hidden sm:block">{l}</span>
            </div>
          ))}
        </div>
        <div className="min-w-0 space-y-4 bg-background p-3 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-section">Good morning, Amelia</p><p className="text-meta text-muted-foreground">10 tasks due this week</p></div>
            <AvatarGroup people={people} size="sm" className="hidden sm:flex" />
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[["Active projects", "5"], ["Tasks done", "13"], ["Collected", "$8.0K"]].map(([l, v]) => (
              <div key={l} className="rounded-lg border bg-card p-2.5 sm:p-3"><p className="text-meta text-muted-foreground">{l}</p><p className="tabular text-lg font-semibold sm:text-xl">{v}</p></div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="rounded-lg border bg-card p-3 sm:col-span-3">
              <p className="mb-3 text-label font-medium">Revenue overview</p>
              <div className="flex h-24 items-end gap-2 sm:h-28">
                {bars.map((h, i) => (
                  <div key={i} className="flex h-full flex-1 items-end gap-0.5"><span className="w-1/2 rounded-t-sm bg-chart-1" style={{ height: `${h}%` }} /><span className="w-1/2 rounded-t-sm bg-chart-2" style={{ height: `${Math.min(100, h + 9)}%` }} /></div>
                ))}
              </div>
            </div>
            <div className="hidden space-y-3 rounded-lg border bg-card p-3 sm:col-span-2 sm:block">
              <p className="text-label font-medium">Recent projects</p>
              {projects.map((p) => (
                <div key={p.name} className="space-y-1"><div className="flex justify-between text-meta"><span className="truncate font-medium">{p.name}</span><span className="tabular text-muted-foreground">{p.pct}%</span></div><ProgressBar value={p.pct} tone={p.tone} size="sm" label={p.name} /></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
