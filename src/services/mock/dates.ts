import { MOCK_NOW } from "@/config/mock"
import type { IsoDate } from "@/types/domain"

const DAY = 86_400_000
const BASE = Date.UTC(MOCK_NOW.getUTCFullYear(), MOCK_NOW.getUTCMonth(), MOCK_NOW.getUTCDate())

/** ISO timestamp `days` from the mock "now" day, at the given UTC hour. */
export function at(days: number, hour = 12, minute = 0): IsoDate {
  return new Date(BASE + days * DAY + hour * 3_600_000 + minute * 60_000).toISOString()
}
