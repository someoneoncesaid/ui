"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  ScrollArea as ScrollAreaPrimitive,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport
} from "@ui-sdk/react/scroll-area"

export type ScrollAreaProps = ComponentProps<typeof ScrollAreaPrimitive> & {
  children?: ReactNode
  viewportLabel?: string
}

export function ScrollArea({
  children,
  viewportLabel,
  type = "hover",
  scrollHideDelay = 900,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive
      {...props}
      type={type}
      scrollHideDelay={scrollHideDelay}
    >
      <ScrollAreaViewport role="region" aria-label={viewportLabel}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollAreaPrimitive>
  )
}

export {
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport
}
