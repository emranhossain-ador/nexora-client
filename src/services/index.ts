/**
 * Data access boundary. Everything the UI reads comes through these
 * functions. They are backed by in-memory fixtures today; replacing the
 * implementations with HTTP calls later must not change these signatures.
 */
export * from "./session"
export * from "./projects"
export * from "./tasks"
export * from "./clients"
export * from "./invoices"
export * from "./team"
export * from "./notifications"
export * from "./activity"
export * from "./dashboard"
export * from "./reports"
export * from "./search"
