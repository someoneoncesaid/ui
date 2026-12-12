"use client"

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode
} from "react"
import {
  Tabs as TabsPrimitive,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab
} from "@ui-sdk/react/tabs"

import { ChevronLeftIcon, ChevronRightIcon } from "./icons"
import { SuggestionHeight } from "./suggestion-height"

function TabsViewport({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLElement | null>(null)
  const [edges, setEdges] = useState({ left: false, right: false })

  useLayoutEffect(() => {
    const track = frame.current?.querySelector<HTMLElement>(
      '[data-slot="tabs-list"]'
    )
    if (!track) return
    list.current = track
    const update = () => {
      const limit = Math.max(0, track.scrollWidth - track.clientWidth)
      const x =
        getComputedStyle(track).direction === "rtl"
          ? limit + track.scrollLeft
          : track.scrollLeft
      const left = x > 1
      const right = limit - x > 1
      setEdges((previous) =>
        previous.left === left && previous.right === right
          ? previous
          : { left, right }
      )
    }
    const resize = new ResizeObserver(update)
    const observe = () => {
      resize.disconnect()
      resize.observe(track)
      for (const tab of track.querySelectorAll('[role="tab"]'))
        resize.observe(tab)
      update()
    }
    const mutation = new MutationObserver(observe)
    mutation.observe(track, {
      childList: true,
      subtree: true,
      characterData: true
    })
    const direction = new MutationObserver(update)
    for (let node: HTMLElement | null = track; node; node = node.parentElement)
      direction.observe(node, { attributes: true, attributeFilter: ["dir"] })
    track.addEventListener("scroll", update, { passive: true })
    observe()
    return () => {
      list.current = null
      resize.disconnect()
      mutation.disconnect()
      direction.disconnect()
      track.removeEventListener("scroll", update)
    }
  }, [])

  function scroll(direction: number) {
    const track = list.current
    if (!track) return
    track.scrollBy({
      left: Math.max(60, track.clientWidth * 0.7) * direction,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth"
    })
  }

  return (
    <div ref={frame} data-slot="tabs-viewport">
      {children}
      {edges.left || edges.right ? (
        <>
          <button
            type="button"
            data-slot="tabs-scroll-left"
            aria-label="Scroll tabs left"
            aria-disabled={!edges.left}
            tabIndex={edges.left ? 0 : -1}
            onClick={() => {
              if (edges.left) scroll(-1)
            }}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            data-slot="tabs-scroll-right"
            aria-label="Scroll tabs right"
            aria-disabled={!edges.right}
            tabIndex={edges.right ? 0 : -1}
            onClick={() => {
              if (edges.right) scroll(1)
            }}
          >
            <ChevronRightIcon />
          </button>
        </>
      ) : null}
    </div>
  )
}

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
      <TabsViewport>
        <TabsList aria-label={label}>
          {items.map((item) => (
            <TabsTab
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              {item.icon}
              {item.label}
            </TabsTab>
          ))}
          <TabsIndicator />
        </TabsList>
      </TabsViewport>
      <SuggestionHeight slot="tabs-panel-frame">
        <div data-slot="tabs-panels">
          {items.map((item) => (
            <TabsPanel key={item.value} value={item.value}>
              {item.content}
            </TabsPanel>
          ))}
        </div>
      </SuggestionHeight>
    </TabsPrimitive>
  )
}

export { TabsIndicator, TabsList, TabsPanel, TabsTab }
