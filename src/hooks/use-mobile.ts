import * as React from "react"

const MOBILE_BREAKPOINT = 768

/**
 * True below the `md` breakpoint. Always returns false on the server and for
 * the first client render so hydration matches the server HTML, then
 * updates after mount. (A useSyncExternalStore version hydrated with a
 * mismatch warning in production below the breakpoint.)
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => setIsMobile(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return isMobile
}
