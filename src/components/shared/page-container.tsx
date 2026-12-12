import { cn } from "@/lib/utils"

const sizes = {
  default: "max-w-[88rem]",
  narrow: "max-w-4xl",
  full: "max-w-none",
} as const

/** Consistent page gutters and max width for every dashboard route. */
export function PageContainer({
  children,
  size = "default",
  className,
}: {
  children: React.ReactNode
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <div className={cn("mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-8 lg:py-8", sizes[size], className)}>
      {children}
    </div>
  )
}
