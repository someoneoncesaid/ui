import { useEffect, useState, type ReactNode } from "react"
import type { ThemeAppearance } from "@oncesaid/ui"
import { useSiteTone } from "../docs-site/components/site-tone"
import { ThemeCard } from "../docs-site/components/theme-card"
import "./styles"

function readAppearance(): ThemeAppearance {
  const root = document.documentElement
  const explicit = root.classList.contains("dark")
    ? "dark"
    : root.classList.contains("light")
      ? "light"
      : ""
  if (explicit === "dark" || explicit === "light") return explicit
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/** Follows the docs color mode. */
export function useDocsAppearance() {
  const [appearance, setAppearance] = useState<ThemeAppearance | undefined>(
    undefined
  )

  useEffect(() => {
    const root = document.documentElement
    const update = () => setAppearance(readAppearance())
    update()
    const observer = new MutationObserver(update)
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    })
    const media = matchMedia("(prefers-color-scheme: dark)")
    media.addEventListener("change", update)
    return () => {
      observer.disconnect()
      media.removeEventListener("change", update)
    }
  }, [])

  return appearance
}

/**
 * App-owned preview shell. Rspress injects it through the plugin's `frame`
 * option. The toolbar and the `data-example` scope are rendered by the
 * caller, so only the preview content gets the demo scope.
 */
export default function DemoShell({ children }: { children: ReactNode }) {
  const appearance = useDocsAppearance()
  const tone = useSiteTone()

  return (
    <ThemeCard
      className="demo-frame sink-demo rp-not-doc"
      tone={tone}
      appearance={appearance}
    >
      {children}
    </ThemeCard>
  )
}
