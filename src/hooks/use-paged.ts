import { useState } from "react"

/**
 * Cursor-style paging over an in-memory list. The UI exposes "Newer / Older"
 * and a range label but never a total count, matching the keyset pagination
 * the approved indexes are designed for (docs: no skip(), no total counts).
 * A real backend replaces the slice with a cursor request.
 */
export function usePaged<T>(items: T[], initialPageSize = 10) {
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const lastPage = Math.max(0, Math.ceil(items.length / pageSize) - 1)
  const current = Math.min(page, lastPage)
  const start = current * pageSize
  const pageItems = items.slice(start, start + pageSize)
  return {
    pageItems,
    page: current,
    pageSize,
    rangeStart: pageItems.length === 0 ? 0 : start + 1,
    rangeEnd: start + pageItems.length,
    hasPrev: current > 0,
    hasNext: current < lastPage,
    prev: () => setPage(Math.max(0, current - 1)),
    next: () => setPage(Math.min(lastPage, current + 1)),
    reset: () => setPage(0),
    setPageSize: (size: number) => {
      setPageSize(size)
      setPage(0)
    },
  }
}
