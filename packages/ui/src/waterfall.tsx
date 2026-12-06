"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Waterfall as WaterfallPrimitive,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  type WaterfallData,
} from "@ui-sdk/react/waterfall"

export type { WaterfallData }

export type WaterfallProps = ComponentProps<typeof WaterfallPrimitive> & {
  children?: ReactNode
  items: WaterfallData
  sizes?: Record<string, ReactNode>
}

export function Waterfall({
  items,
  sizes,
  children,
  ...props
}: WaterfallProps) {
  if (children) {
    return (
      <WaterfallPrimitive {...props} items={items}>
        {children}
      </WaterfallPrimitive>
    )
  }

  return (
    <WaterfallPrimitive {...props} items={items}>
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>Name</WaterfallColumnHeader>
        <WaterfallColumnHeader>Size</WaterfallColumnHeader>
        <WaterfallColumnHeader aria-label="Timeline">
          <WaterfallAxis maxTicks={5} />
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {items.map((item) => (
        <WaterfallRow key={item.value} value={item.value}>
          <WaterfallRowHeader>{item.label}</WaterfallRowHeader>
          <WaterfallCell>{sizes?.[item.value]}</WaterfallCell>
          <WaterfallBar />
        </WaterfallRow>
      ))}
    </WaterfallPrimitive>
  )
}

export {
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
}
