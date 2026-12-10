"use client"

import type { ComponentProps } from "react"
import { ButtonGroupHighlight } from "./button-group-highlight"

export type ButtonGroupProps = ComponentProps<"div"> & {
  /** 排列方向 */
  orientation?: "horizontal" | "vertical"
}

export function ButtonGroup({
  orientation = "horizontal",
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      {...props}
      data-sink-button-group=""
      data-orientation={orientation}
    >
      <ButtonGroupHighlight />
      {children}
    </div>
  )
}
