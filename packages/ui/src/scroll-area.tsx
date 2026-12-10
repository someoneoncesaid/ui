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
  /** 子节点 */
  children?: ReactNode
  /** 滚动区域的无障碍标签 */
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
      <ScrollAreaScrollbar orientation="horizontal">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollAreaPrimitive>
  )
}

export {
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport
} from "@ui-sdk/react/scroll-area"
