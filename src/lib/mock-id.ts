/**
 * Ids for records created locally by the mock UI (before a backend exists).
 * Real ids come from the API; these only keep React keys and hrefs stable.
 */
export function mockObjectId(): string {
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}
