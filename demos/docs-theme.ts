import { useCallback, useContext, useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { ThemeContext } from "@rspress/core/runtime"
import type { ThemeSwitchValue } from "@oncesaid/ui"

/** Must match Rspress's own appearance storage key. */
const APPEARANCE_KEY = "rspress-theme-appearance"

function readMode(): ThemeSwitchValue {
  try {
    const stored = window.localStorage.getItem(APPEARANCE_KEY)
    if (stored === "light" || stored === "dark") return stored
  } catch {
    // Storage unavailable; fall back to system.
  }
  return "system"
}

/**
 * Persist an explicit mode and notify Rspress's external store.
 * Bypasses context `setTheme`, which rewrites a choice equal to the
 * system value to `auto` — explicit choices must stay selected.
 */
function writeAppearance(mode: ThemeSwitchValue) {
  try {
    window.localStorage.setItem(
      APPEARANCE_KEY,
      mode === "system" ? "auto" : mode
    )
  } catch {
    // Storage unavailable; the store sync below still applies it.
  }
  window.dispatchEvent(
    new CustomEvent("RSPRESS_SYNC_STORAGE_EVENT_NAME", {
      detail: { key: APPEARANCE_KEY },
    })
  )
  window.dispatchEvent(new StorageEvent("storage", { key: APPEARANCE_KEY }))
}

/**
 * Bridges a demo's ThemeSwitch to the docs site's own theme state, so
 * the demo drives the whole page — and the header switch stays in sync
 * via the dispatched storage events.
 */
export function useDocsThemeMode() {
  const { theme } = useContext(ThemeContext)
  const [mode, setMode] = useState<ThemeSwitchValue>("system")

  // Stay in sync when the header switch (or another tab) changes theme.
  useEffect(() => {
    setMode(readMode())
  }, [theme])

  useEffect(() => {
    setMode(readMode())
    const sync = () => setMode(readMode())
    const query = window.matchMedia("(prefers-color-scheme: dark)")
    window.addEventListener("storage", sync)
    query.addEventListener("change", sync)
    return () => {
      window.removeEventListener("storage", sync)
      query.removeEventListener("change", sync)
    }
  }, [])

  const handleChange = useCallback((next: ThemeSwitchValue) => {
    setMode(next)
    flushSync(() => writeAppearance(next))
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => setMode(readMode()))
    )
  }, [])

  return { mode, handleChange, theme }
}
