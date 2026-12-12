"use client"

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type Column<T> = {
  id: string
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  /** Only columns backed by an approved index should be sortable. */
  sortable?: boolean
  className?: string
  align?: "left" | "right"
  /** Hide this column below the given breakpoint. */
  hideBelow?: "lg" | "xl"
}

export type SortState = { id: string; direction: "asc" | "desc" }

/**
 * Responsive table: a real table from md up, stacked cards on small screens
 * (via `renderCard`) so nothing relies on sideways scrolling.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  renderCard,
  caption,
  sort,
  onSortChange,
  onRowClick,
}: {
  columns: Column<T>[]
  rows: T[]
  getRowId: (row: T) => string
  renderCard: (row: T) => React.ReactNode
  caption: string
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  onRowClick?: (row: T) => void
}) {
  const hide = { lg: "hidden lg:table-cell", xl: "hidden xl:table-cell" } as const
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs md:block">
        <Table>
          <caption className="sr-only">{caption}</caption>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              {columns.map((col) => {
                const active = sort?.id === col.id
                return (
                  <TableHead
                    key={col.id}
                    aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
                    className={cn("h-10 px-4 text-meta font-medium text-muted-foreground", col.align === "right" && "text-right", col.hideBelow && hide[col.hideBelow], col.className)}
                  >
                    {col.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange({ id: col.id, direction: active && sort.direction === "asc" ? "desc" : "asc" })}
                        className={cn("-mx-1.5 inline-flex items-center gap-1 rounded px-1.5 py-1 transition-colors hover:text-foreground", col.align === "right" && "flex-row-reverse")}
                      >
                        {col.header}
                        {active ? sort.direction === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ChevronsUpDown className="size-3 opacity-50" />}
                      </button>
                    ) : (
                      col.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={getRowId(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(onRowClick && "cursor-pointer")}
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.id}
                    className={cn("px-4 py-3", col.align === "right" && "text-right", col.hideBelow && hide[col.hideBelow], col.className)}
                  >
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col gap-3 md:hidden" aria-label={caption}>
        {rows.map((row) => (
          <li key={getRowId(row)}>{renderCard(row)}</li>
        ))}
      </ul>
    </>
  )
}
