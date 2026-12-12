import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { avatarTone, initials } from "@/lib/format"
import { cn } from "@/lib/utils"

const sizes = {
  xs: "size-5 text-[0.5625rem]",
  sm: "size-6 text-[0.6875rem]",
  md: "size-8 text-meta",
  lg: "size-10 text-label",
  xl: "size-14 text-base",
} as const

export function UserAvatar({
  name,
  image,
  size = "md",
  className,
}: {
  name: string
  image?: string | null
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <Avatar className={cn(sizes[size], className)} title={name}>
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback className={cn("font-medium", avatarTone(name))}>{initials(name)}</AvatarFallback>
    </Avatar>
  )
}

/** Square-ish tile for companies and organizations. */
export function CompanyAvatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const dims = { sm: "size-7 text-[0.6875rem]", md: "size-9 text-meta", lg: "size-12 text-label" }[size]
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center rounded-lg font-semibold", dims, avatarTone(name), className)}
    >
      {initials(name)}
    </span>
  )
}
