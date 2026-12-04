import type { ReactNode } from "react"
import { ThemeCard } from "./index"
import "./styles"

export function DemoFrame({ name, children }: { name: string; children: ReactNode }) {
  return (
    <ThemeCard className="sink-demo">
      <div data-example={name + "/basic"}>{children}</div>
    </ThemeCard>
  )
}
