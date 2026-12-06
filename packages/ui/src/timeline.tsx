"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Timeline as TimelinePrimitive,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@ui-sdk/react/timeline"

export type TimelineEntry = {
  title: ReactNode
  time: ReactNode
  dateTime?: string
  description?: ReactNode
}

export type TimelineProps = ComponentProps<typeof TimelinePrimitive> & {
  /** 子节点 */
  children?: ReactNode
  /** 项目列表 */
  items?: TimelineEntry[]
}

export function Timeline({ items, children, ...props }: TimelineProps) {
  if (children || !items) {
    return <TimelinePrimitive {...props}>{children}</TimelinePrimitive>
  }

  return (
    <TimelinePrimitive {...props}>
      {items.map((item, index) => (
        <TimelineItem key={`${index}-${String(item.title)}`}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{item.title}</TimelineTitle>
          <TimelineTime dateTime={item.dateTime}>{item.time}</TimelineTime>
          <TimelineDescription>{item.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </TimelinePrimitive>
  )
}

export {
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
}
