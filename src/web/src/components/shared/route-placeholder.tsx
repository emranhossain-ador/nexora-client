type RoutePlaceholderProps = {
  title: string
  phase: string
}

/** Temporary stand-in for a route that is built in a later phase. */
export function RoutePlaceholder({ title, phase }: RoutePlaceholderProps) {
  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">
        Placeholder route. Implemented in {phase}.
      </p>
    </main>
  )
}
