"use client"

import { useEffect, useRef, type CSSProperties } from "react"
import { SliderValue } from "@ui-sdk/react/slider"
import { RollingNumber } from "./rolling-number"

function SliderBubble({
  dragging,
  percent
}: {
  dragging: boolean
  percent: number
}) {
  const bubble = useRef<HTMLSpanElement>(null)
  const wasDragging = useRef(false)
  useEffect(() => {
    const node = bubble.current!
    const released = wasDragging.current && !dragging
    wasDragging.current = dragging
    if (!released) {
      node.removeAttribute("data-linger")
      return
    }
    node.setAttribute("data-linger", "")
    const timer = window.setTimeout(
      () => node.removeAttribute("data-linger"),
      700
    )
    return () => window.clearTimeout(timer)
  }, [dragging])
  return (
    <span
      ref={bubble}
      data-slot="slider-bubble"
      aria-hidden="true"
      style={{ "--slider-at": percent } as CSSProperties}
    >
      <SliderValue>
        {(state) => (
          <RollingNumber
            value={
              typeof state.value === "number" ? state.value : state.value[0]
            }
            text={state.text}
          />
        )}
      </SliderValue>
    </span>
  )
}

export { SliderBubble }
