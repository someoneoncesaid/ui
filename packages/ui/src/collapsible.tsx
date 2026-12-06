"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Collapsible as CollapsiblePrimitive,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"

export type CollapsibleProps = ComponentProps<typeof CollapsiblePrimitive> & {
  trigger?: ReactNode
}

export function Collapsible({
  trigger,
  children,
  ...props
}: CollapsibleProps) {
  if (trigger === undefined) {
    return (
      <CollapsiblePrimitive {...props}>{children}</CollapsiblePrimitive>
    )
  }

  return (
    <CollapsiblePrimitive {...props}>
      <CollapsibleTrigger>{trigger}</CollapsibleTrigger>
      <CollapsiblePanel>{children}</CollapsiblePanel>
    </CollapsiblePrimitive>
  )
}

export { CollapsiblePanel, CollapsibleTrigger }
