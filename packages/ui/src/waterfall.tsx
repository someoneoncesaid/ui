"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Waterfall as WaterfallPrimitive,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  type WaterfallData
} from "@ui-sdk/react/waterfall"

import { ChevronRightIcon } from "./icons"
import { SuggestionHeight } from "./suggestion-height"

function flattenSpans(items: WaterfallData): WaterfallData {
  return items.flatMap((item) =>
    item.children?.length ? [item, ...flattenSpans(item.children)] : [item]
  )
}

export type { WaterfallData }

export type WaterfallProps = ComponentProps<typeof WaterfallPrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 项目列表 */
  items: WaterfallData
  /** 尺寸列表 */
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
    <SuggestionHeight slot="waterfall-frame">
      <WaterfallPrimitive {...props} items={items}>
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>Name</WaterfallColumnHeader>
          <WaterfallColumnHeader>Size</WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="Timeline">
            <WaterfallAxis maxTicks={5} />
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        {flattenSpans(items).map((item) => (
          <WaterfallRow key={item.value} value={item.value}>
            <WaterfallRowHeader>
              {item.children?.length ? (
                <WaterfallIndicator>
                  <ChevronRightIcon />
                </WaterfallIndicator>
              ) : null}
              {item.label}
            </WaterfallRowHeader>
            <WaterfallCell>{sizes?.[item.value]}</WaterfallCell>
            <WaterfallBar />
          </WaterfallRow>
        ))}
      </WaterfallPrimitive>
    </SuggestionHeight>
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
  WaterfallRowHeader
}
