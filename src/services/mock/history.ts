/**
 * MOCK HISTORY. Aggregates before the fixture window, so charts have a full
 * year of shape. Real reports would come from backend aggregation queries;
 * the approved indexes do not yet cover revenue-by-period reads (docs §indexes).
 * Amounts are USD major units; services convert to integer minor units.
 */
export const MONTHS_2026 = [
  "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
  "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12",
] as const

export const baseCollectedMajor: Record<string, number> = {
  "2026-01": 21800, "2026-02": 19400, "2026-03": 26300, "2026-04": 24100,
  "2026-05": 28900, "2026-06": 31200, "2026-07": 27600, "2026-08": 24200,
  "2026-09": 0, "2026-10": 0, "2026-11": 0, "2026-12": 0,
}

export const baseInvoicedMajor: Record<string, number> = {
  "2026-01": 24500, "2026-02": 22100, "2026-03": 27800, "2026-04": 26400,
  "2026-05": 30500, "2026-06": 33800, "2026-07": 29900, "2026-08": 8000,
  "2026-09": 0, "2026-10": 0, "2026-11": 0, "2026-12": 0,
}

export const tasksCompletedByMonth: Record<string, { completed: number; created: number }> = {
  "2026-01": { completed: 31, created: 38 }, "2026-02": { completed: 34, created: 36 },
  "2026-03": { completed: 40, created: 42 }, "2026-04": { completed: 37, created: 35 },
  "2026-05": { completed: 45, created: 44 }, "2026-06": { completed: 48, created: 50 },
  "2026-07": { completed: 43, created: 41 }, "2026-08": { completed: 46, created: 47 },
  "2026-09": { completed: 52, created: 49 }, "2026-10": { completed: 55, created: 53 },
  "2026-11": { completed: 58, created: 61 }, "2026-12": { completed: 21, created: 24 },
}

export const cumulativeClients: Record<string, number> = {
  "2026-01": 3, "2026-02": 3, "2026-03": 4, "2026-04": 4, "2026-05": 5, "2026-06": 6,
  "2026-07": 6, "2026-08": 7, "2026-09": 7, "2026-10": 8, "2026-11": 10, "2026-12": 10,
}
