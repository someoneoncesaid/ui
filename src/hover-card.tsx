"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  HoverCard as HoverCardPrimitive,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card"

export type HoverCardProps = ComponentProps<typeof HoverCardPrimitive> & {
  trigger?: ReactNode
  href?: string
  content?: ReactNode
}

export function HoverCard({
  trigger,
  href,
  content,
  children,
  ...props
}: HoverCardProps) {
  if (trigger === undefined) {
    return <HoverCardPrimitive {...props}>{children}</HoverCardPrimitive>
  }

  return (
    <HoverCardPrimitive {...props}>
      <HoverCardTrigger href={href}>{trigger}</HoverCardTrigger>
      {content !== undefined ? (
        <HoverCardContent>{content}</HoverCardContent>
      ) : null}
    </HoverCardPrimitive>
  )
}

export { HoverCardContent, HoverCardTrigger }
