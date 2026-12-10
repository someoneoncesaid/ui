import { useCallback, useContext, useEffect, useState } from "react"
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

function systemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

/**
 * Bridges a demo's ThemeSwitch to the docs site's own theme state
 * (Rspress ThemeContext + its `auto` storage convention), so the demo
 * drives the whole page — and the header switch stays in sync via a
 * dispatched storage event.
 */
export function useDocsThemeMode() {
  const { theme, setTheme } = useContext(ThemeContext)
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

  const handleChange = useCallback(
    (next: ThemeSwitchValue) => {
      setMode(next)
      if (next === "system") {
        try {
          window.localStorage.setItem(APPEARANCE_KEY, "auto")
        } catch {
          // Ignore; applying the theme below still works.
        }
        setTheme?.(systemTheme())
      } else {
        setTheme?.(next)
      }
      window.dispatchEvent(
        new StorageEvent("storage", { key: APPEARANCE_KEY })
      )
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => setMode(readMode()))
      )
    },
    [setTheme]
  )

  return { mode, handleChange, theme }
}
