import { MOCK_NOW } from "@/config/mock"
import type { IsoDate } from "@/types/domain"

/** Display timezone of the active organization (docs: display only, storage is UTC). */
export const ORG_TIMEZONE = "Europe/London"

const DAY_MS = 86_400_000

export function formatDate(
  iso: IsoDate | null | undefined,
  style: "short" | "medium" | "long" = "medium"
): string {
  if (!iso) return "—"
  const options: Intl.DateTimeFormatOptions =
    style === "short"
      ? { month: "short", day: "numeric" }
      : style === "long"
        ? { weekday: "long", month: "long", day: "numeric", year: "numeric" }
        : { month: "short", day: "numeric", year: "numeric" }
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: ORG_TIMEZONE }).format(new Date(iso))
}

export function formatDateTime(iso: IsoDate | null | undefined): string {
  if (!iso) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: ORG_TIMEZONE,
  }).format(new Date(iso))
}

/** Whole days from the mock "now" to the date (negative = in the past). */
export function daysFromNow(iso: IsoDate): number {
  return Math.round((new Date(iso).getTime() - MOCK_NOW.getTime()) / DAY_MS)
}

export function formatRelative(iso: IsoDate): string {
  const diffMs = new Date(iso).getTime() - MOCK_NOW.getTime()
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  const minutes = Math.round(diffMs / 60_000)
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute")
  const hours = Math.round(diffMs / 3_600_000)
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour")
  const days = Math.round(diffMs / DAY_MS)
  if (Math.abs(days) < 30) return rtf.format(days, "day")
  return formatDate(iso, "medium")
}

export function isPast(iso: IsoDate | null): boolean {
  return !!iso && new Date(iso).getTime() < MOCK_NOW.getTime()
}

/** Greeting for the welcome banner, based on the org-local hour of the mock "now". */
export function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: ORG_TIMEZONE }).format(MOCK_NOW)
  )
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}
