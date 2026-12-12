"use client"

import { usePathname } from "next/navigation"

import { segmentLabels } from "@/config/navigation"

import { Breadcrumbs, type BreadcrumbEntry } from "./breadcrumbs"

/**
 * Breadcrumbs derived from the URL. `labels` maps a full path to a display
 * name (e.g. a project slug to its name) so detail pages read naturally.
 */
export function RouteBreadcrumbs({ labels }: { labels: Record<string, string> }) {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean)
  const items: BreadcrumbEntry[] = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/")
    const fallback = /^[0-9a-f]{24}$/.test(segment) ? "Details" : segment.replace(/-/g, " ")
    return { label: labels[href] ?? segmentLabels[segment] ?? fallback, href }
  })
  return <Breadcrumbs items={items} />
}
