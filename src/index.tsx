"use client"

import { Button } from "@ui-sdk/react/button"
import type { ComponentProps } from "react"
import "./theme.css"

export type ThemeTone =
  | "white"
  | "paper"
  | "ink"
  | "blueprint"
  | "signal"
  | "sage"
  | "sky"
  | "butter"

export type ThemeAppearance = "light" | "dark"
export type ThemeButtonVariant = "primary" | "secondary" | "ghost" | "danger"
export type ThemeButtonSize = "sm" | "md" | "lg"

export type ThemeCardProps = ComponentProps<"article"> & {
  tone?: ThemeTone
  appearance?: ThemeAppearance
}

export type ThemeButtonProps = ComponentProps<typeof Button> & {
  variant?: ThemeButtonVariant
  size?: ThemeButtonSize
}

export type ButtonGroupProps = ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}

const buttonVariants = {
  primary: "solid",
  secondary: "secondary",
  ghost: "ghost",
  danger: "destructive",
} as const

function ThemeCard({
  tone = "white",
  appearance,
  ...props
}: ThemeCardProps) {
  return (
    <article
      {...props}
      data-sink-theme=""
      data-tone={tone}
      data-appearance={appearance}
    />
  )
}

function ThemeButton({
  variant = "primary",
  size = "md",
  ...props
}: ThemeButtonProps) {
  return (
    <Button
      {...props}
      data-sink-button=""
      data-variant={buttonVariants[variant]}
      data-size={size}
    />
  )
}

function ButtonGroup({ orientation = "horizontal", ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      {...props}
      data-sink-button-group=""
      data-orientation={orientation}
    />
  )
}

export { ThemeCard, ThemeButton, ButtonGroup }
