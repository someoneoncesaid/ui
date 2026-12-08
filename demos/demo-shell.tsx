import { useEffect, useState, type ReactNode } from "react"
import { ThemeCard, type ThemeAppearance } from "@oncesaid/ui"
import "./styles"

function readAppearance(): ThemeAppearance {
  const root = document.documentElement
  const explicit =
    root.dataset.theme ||
    root.dataset.prefersColor ||
    (root.classList.contains("dark")
      ? "dark"
      : root.classList.contains("light")
        ? "light"
        : "")
  if (explicit === "dark" || explicit === "light") return explicit
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/** Follows the docs color mode, whether it comes from dumi or Rspress. */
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
      attributeFilter: ["class", "data-theme", "data-prefers-color"],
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
 * option; dumi uses it directly. The toolbar and the `data-example` scope are
 * rendered by the caller, so only the preview content gets the demo scope.
 */
export default function DemoShell({ children }: { children: ReactNode }) {
  const appearance = useDocsAppearance()

  return (
    <ThemeCard
      className="demo-frame sink-demo rp-not-doc"
      appearance={appearance}
    >
      {children}
    </ThemeCard>
  )
}
