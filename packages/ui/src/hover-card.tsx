"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  HoverCard as HoverCardPrimitive,
  HoverCardContent,
  HoverCardTrigger
} from "@ui-sdk/react/hover-card"

export type HoverCardProps = ComponentProps<typeof HoverCardPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 链接地址 */
  href?: string
  /** 浮层内容 */
  content?: ReactNode
}

export function HoverCard({
  trigger,
  href,
  content,
  children,
  delay = 500,
  closeDelay = 140,
  ...props
}: HoverCardProps) {
  if (trigger === undefined) {
    return (
      <HoverCardPrimitive {...props} delay={delay} closeDelay={closeDelay}>
        {children}
      </HoverCardPrimitive>
    )
  }

  return (
    <HoverCardPrimitive {...props} delay={delay} closeDelay={closeDelay}>
      <HoverCardTrigger href={href}>{trigger}</HoverCardTrigger>
      {content !== undefined ? (
        <HoverCardContent side="bottom" align="start">
          {content}
        </HoverCardContent>
      ) : null}
    </HoverCardPrimitive>
  )
}

export { HoverCardContent, HoverCardTrigger }
