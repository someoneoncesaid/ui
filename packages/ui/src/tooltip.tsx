"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Tooltip as TooltipPrimitive,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip"

export type TooltipProps = ComponentProps<typeof TooltipPrimitive> & {
  /** 触发元素 */
  trigger?: ReactNode
  /** 浮层内容 */
  content?: ReactNode
  /** 标签 */
  label?: string
}

export function Tooltip({
  trigger,
  content,
  label,
  children,
  ...props
}: TooltipProps) {
  if (trigger === undefined) {
    return <TooltipPrimitive {...props}>{children}</TooltipPrimitive>
  }

  return (
    <TooltipPrimitive {...props}>
      <TooltipTrigger aria-label={label}>{trigger}</TooltipTrigger>
      {content !== undefined ? (
        <TooltipContent>{content}</TooltipContent>
      ) : null}
    </TooltipPrimitive>
  )
}

export { TooltipContent, TooltipTrigger }
