import type { ReactNode } from "react"
import { usePrefersColor } from "dumi"
import { ThemeCard } from "vercel-ui-theme"
import "./styles"

export function DemoFrame({ name, children }: { name: string; children: ReactNode }) {
  const [appearance] = usePrefersColor()

  return (
    <ThemeCard className="sink-demo" appearance={appearance}>
      <div data-example={name + "/basic"}>{children}</div>
    </ThemeCard>
  )
}
