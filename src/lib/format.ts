export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}

const AVATAR_TONES = [
  "bg-[color-mix(in_oklab,var(--chart-1)_16%,var(--card))] text-chart-1",
  "bg-[color-mix(in_oklab,var(--chart-2)_16%,var(--card))] text-chart-2",
  "bg-[color-mix(in_oklab,var(--chart-3)_20%,var(--card))] text-success-soft-foreground",
  "bg-[color-mix(in_oklab,var(--chart-4)_24%,var(--card))] text-warning-soft-foreground",
  "bg-[color-mix(in_oklab,var(--chart-5)_16%,var(--card))] text-danger-soft-foreground",
  "bg-[color-mix(in_oklab,var(--chart-6)_20%,var(--card))] text-chart-6",
] as const

/** Stable tone class for a name/id. Backgrounds are opaque so stacked avatars never show through each other. */
export function avatarTone(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}
