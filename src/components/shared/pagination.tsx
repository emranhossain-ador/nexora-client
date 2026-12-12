"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

/** Cursor-style pager: range label plus Newer / Older, no total count. */
export function Pagination({
  rangeStart,
  rangeEnd,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
}: {
  rangeStart: number
  rangeEnd: number
  hasPrev: boolean
  hasNext: boolean
  onPrev: () => void
  onNext: () => void
  pageSize?: number
  onPageSizeChange?: (size: number) => void
  pageSizeOptions?: number[]
}) {
  if (rangeEnd === 0 && !hasPrev) return null
  return (
    <nav aria-label="Pagination" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-label text-muted-foreground">
        <span className="tabular">
          Showing {rangeStart}–{rangeEnd}
        </span>
        {pageSize && onPageSizeChange ? (
          <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
            <SelectTrigger size="sm" aria-label="Rows per page" className="w-[5.5rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onPrev} disabled={!hasPrev} className="flex-1 sm:flex-none">
          <ChevronLeft /> Newer
        </Button>
        <Button variant="outline" size="sm" onClick={onNext} disabled={!hasNext} className="flex-1 sm:flex-none">
          Older <ChevronRight />
        </Button>
      </div>
    </nav>
  )
}
