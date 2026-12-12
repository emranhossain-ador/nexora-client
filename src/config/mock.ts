/**
 * Mock-environment constants. Everything here exists only because there is no
 * backend yet. A fixed "now" keeps server and client output identical
 * (no hydration mismatches) and keeps relative dates stable for demos.
 */
export const MOCK_NOW = new Date("2026-12-09T09:00:00.000Z")
export const MOCK_NOW_ISO = MOCK_NOW.toISOString()

/** The signed-in user and active organization of the demo session. */
export const MOCK_CURRENT_USER_ID = "65f1d0e4a1b2c3d4e5f60001"
export const MOCK_ACTIVE_ORG_ID = "65f1d0e4a1b2c3d4e5f61001"
