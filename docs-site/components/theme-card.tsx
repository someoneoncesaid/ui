"use client"

import type { ComponentProps } from "react"
import type { ThemeAppearance, ThemeTone } from "@oncesaid/ui"

export type ThemeCardProps = ComponentProps<"article"> & {
  /** 色调 */
  tone?: ThemeTone
  /** 明暗外观 */
  appearance?: ThemeAppearance
}

/**
 * Docs-only theme scope. The published package exposes `ThemeRoot` for the
 * full-page case; demos and previews use this local card so a demo can sit
 * inside the docs page without taking over the viewport.
 */
export function ThemeCard({
  tone = "white",
  appearance,
  ...props
}: ThemeCardProps) {
  return (
    <article
      {...props}
      data-sink-theme=""
      data-theme-components=""
      data-tone={tone}
      data-appearance={appearance}
    />
  )
}
