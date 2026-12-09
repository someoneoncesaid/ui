"use client"

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"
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
  const reduced = useReducedMotion()
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
  }, [])

  if (children || !items) {
    return <TimelinePrimitive {...props}>{children}</TimelinePrimitive>
  }

  const connectorStart =
    props.orientation === "horizontal" ? { scaleX: 0 } : { scaleY: 0 }
  const connectorEnd = { scaleX: 1, scaleY: 1 }
  const markerEnd = { opacity: 1, scale: 1 }
  const occurrences = new Map<string, number>()
  return (
    <TimelinePrimitive {...props}>
      <LayoutGroup>
        {items.map((item) => {
          const identity = JSON.stringify([
            item.dateTime ?? (typeof item.time === "string" ? item.time : ""),
            typeof item.title === "string" ? item.title : ""
          ])
          const occurrence = occurrences.get(identity) ?? 0
          occurrences.set(identity, occurrence + 1)
          return (
            <TimelineItem
              key={`${identity}:${occurrence}`}
              render={
                <motion.div
                  layout={reduced ? false : "position"}
                  initial={
                    mounted.current && !reduced ? { opacity: 0, y: -10 } : false
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.24,
                    layout: { type: "spring", visualDuration: 0.4, bounce: 0 }
                  }}
                />
              }
            >
              <TimelineMarker
                render={
                  <motion.div
                    initial={reduced ? false : { opacity: 0, scale: 0.4 }}
                    animate={reduced ? markerEnd : undefined}
                    whileInView={markerEnd}
                    viewport={{ once: true }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            visualDuration: 0.36,
                            bounce: 0,
                            opacity: { duration: 0.16 }
                          }
                    }
                  />
                }
              />
              <TimelineConnector
                render={
                  <motion.div
                    initial={reduced ? false : connectorStart}
                    animate={reduced ? connectorEnd : undefined}
                    whileInView={connectorEnd}
                    viewport={{ once: true }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", visualDuration: 0.34, bounce: 0, delay: 0.1 }
                    }
                  />
                }
              />
              <TimelineTitle>{item.title}</TimelineTitle>
              <TimelineTime dateTime={item.dateTime}>{item.time}</TimelineTime>
              <TimelineDescription>{item.description}</TimelineDescription>
            </TimelineItem>
          )
        })}
      </LayoutGroup>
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
