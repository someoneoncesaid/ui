"use client"

import type { ComponentProps } from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
export type ButtonSize = "sm" | "md" | "lg"

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> & {
  /** 按钮视觉变体，默认 primary。 */
  variant?: ButtonVariant
  /** 按钮尺寸，默认 md。 */
  size?: ButtonSize
}

const buttonVariants = {
  primary: "solid",
  secondary: "secondary",
  ghost: "ghost",
  danger: "destructive",
} as const

function setButtonPressDepth(element: HTMLElement) {
  const width = element.offsetWidth
  element.style.setProperty(
    "--measured-press-scale",
    String(width > 220 ? 0.985 : width <= 48 ? 0.96 : 0.97)
  )
}

export function Button({
  variant = "primary",
  size = "md",
  onPointerDown,
  onKeyDown,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      {...props}
      data-sink-button=""
      data-variant={buttonVariants[variant]}
      data-size={size}
      onPointerDown={(event) => {
        setButtonPressDepth(event.currentTarget)
        onPointerDown?.(event)
      }}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          setButtonPressDepth(event.currentTarget)
        }
        onKeyDown?.(event)
      }}
    />
  )
}

export const ThemeButton = Button
export type ThemeButtonProps = ButtonProps
export type ThemeButtonVariant = ButtonVariant
export type ThemeButtonSize = ButtonSize
