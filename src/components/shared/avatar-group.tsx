import { cn } from "@/lib/utils"

import { UserAvatar } from "./user-avatar"

type Person = { _id: string; name: string; image?: string | null }

export function AvatarGroup({
  people,
  max = 4,
  size = "sm",
  className,
}: {
  people: Person[]
  max?: number
  size?: "xs" | "sm" | "md"
  className?: string
}) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  const bubble = { xs: "size-5 text-[0.625rem]", sm: "size-6 text-[0.6875rem]", md: "size-8 text-meta" }[size]
  return (
    <div className={cn("flex items-center -space-x-0.5", className)} role="group" aria-label={`Members: ${people.map((p) => p.name).join(", ")}`}>
      {shown.map((p) => (
        <UserAvatar key={p._id} name={p.name} image={p.image} size={size} className="ring-2 ring-card" />
      ))}
      {extra > 0 ? (
        <span className={cn("inline-flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-card", bubble)}>
          +{extra}
        </span>
      ) : null}
    </div>
  )
}
