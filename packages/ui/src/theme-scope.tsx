"use client"

import type { ComponentProps } from "react"

export type ThemeTone =
  | "white"
  | "paper"
  | "ink"
  | "klein"
  | "apple"
  | "field"
  | "canvas"
  | "rednote"
  | "jike"
  | "xiaoyuzhou"
  | "cherry"
  | "board"
  | "native"

export type ThemeAppearance = "light" | "dark"

export type ThemeRootProps = ComponentProps<"div"> & {
  /** 色调 */
  tone?: ThemeTone
  /** 明暗外观 */
  appearance?: ThemeAppearance
}

export function ThemeRoot({
  tone = "white",
  appearance,
  ...props
}: ThemeRootProps) {
  return (
    <div
      {...props}
      data-sink-theme=""
      data-theme-components=""
      data-theme-root=""
      data-tone={tone}
      data-appearance={appearance}
    />
  )
}
