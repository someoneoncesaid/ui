"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Tabs as TabsPrimitive,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs"

export type TabItem = {
  value: string
  label: ReactNode
  content?: ReactNode
  icon?: ReactNode
  disabled?: boolean
}

export type TabsProps = ComponentProps<typeof TabsPrimitive> & {
  /** 项目列表 */
  items?: TabItem[]
  /** 标签 */
  label?: string
}

export function Tabs({ items, label, children, ...props }: TabsProps) {
  if (children || !items) {
    return <TabsPrimitive {...props}>{children}</TabsPrimitive>
  }

  return (
    <TabsPrimitive {...props}>
      <TabsList aria-label={label}>
        {items.map((item) => (
          <TabsTab key={item.value} value={item.value} disabled={item.disabled}>
            {item.icon}
            {item.label}
          </TabsTab>
        ))}
        <TabsIndicator />
      </TabsList>
      <div data-slot="tabs-panels">
        {items.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            {item.content}
          </TabsPanel>
        ))}
      </div>
    </TabsPrimitive>
  )
}

export { TabsIndicator, TabsList, TabsPanel, TabsTab }
