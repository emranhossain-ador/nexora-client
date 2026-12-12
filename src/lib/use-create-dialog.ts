"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

/**
 * Create-dialog state that can also be opened from the topbar's "New" menu
 * via `?new=1`. Derived (no effect): closing clears the param.
 */
export function useCreateDialog() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const fromQuery = params.get("new") === "1"
  const [local, setLocal] = useState(false)

  return {
    open: fromQuery || local,
    setOpen(next: boolean) {
      setLocal(next)
      if (!next && fromQuery) router.replace(pathname, { scroll: false })
    },
  }
}
