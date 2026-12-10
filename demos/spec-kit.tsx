import { RotateCcw } from "lucide-react"
import type { ReactNode } from "react"
import { ThemeCard } from "../docs-site/components/theme-card"
import { useDocsAppearance } from "./demo-shell"
import "./styles"
import "./theme-spec.css"

/** Shared shell for the visual design-spec panels on the theme page. */
export function SpecRoot({
  name,
  children,
}: {
  name: "radius" | "state" | "motion" | "space" | "layout"
  children: ReactNode
}) {
  const appearance = useDocsAppearance()

  return (
    <ThemeCard className={`ts-root ts-${name}-root`} appearance={appearance}>
      {children}
    </ThemeCard>
  )
}

export function SpecSubhead({
  label,
  hint,
  action,
}: {
  label: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="ts-subhead">
      <div className="ts-subhead__text">
        <span className="ts-subhead__label">{label}</span>
        {hint ? <span className="ts-subhead__hint">{hint}</span> : null}
      </div>
      {action}
    </div>
  )
}

export function ReplayButton({
  onClick,
  label = "重播",
}: {
  onClick: () => void
  label?: string
}) {
  return (
    <button type="button" className="ts-replay" data-slot="ts-replay" onClick={onClick}>
      <RotateCcw size={11} aria-hidden="true" />
      {label}
    </button>
  )
}
