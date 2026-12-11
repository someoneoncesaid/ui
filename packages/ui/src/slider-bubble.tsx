"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { RollingNumber } from "./rolling-number"

function SliderBubble({
  value,
  percent,
  text
}: {
  value: number
  percent: number
  text: string
}) {
  const bubble = useRef<HTMLSpanElement>(null)
  const [readout, setReadout] = useState<{ value: number; text: string } | null>(null)
  useLayoutEffect(() => {
    const node = bubble.current!
    const thumb = node.parentElement!
    const input = thumb.querySelector<HTMLInputElement>('input[type="range"]')
    let dragging = thumb.hasAttribute("data-dragging")
    let timer: number | undefined
    const measure = () => {
      const text = input?.getAttribute("aria-valuetext")
      if (input && text !== null && text !== undefined) {
        const next = input.valueAsNumber
        setReadout((previous) =>
          previous?.value === next && previous.text === text
            ? previous
            : { value: next, text }
        )
      }
      const active = thumb.hasAttribute("data-dragging")
      if (active === dragging) return
      dragging = active
      window.clearTimeout(timer)
      node.toggleAttribute("data-linger", !active)
      if (!active) {
        timer = window.setTimeout(() => node.removeAttribute("data-linger"), 700)
      }
    }
    const observer = new MutationObserver(measure)
    observer.observe(thumb, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-dragging", "aria-valuetext"]
    })
    measure()
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <span
      ref={bubble}
      data-slot="slider-bubble"
      aria-hidden="true"
      style={{ "--slider-at": percent } as CSSProperties}
    >
      <span data-slot="slider-value">
        <RollingNumber
          value={readout?.value ?? value}
          text={readout?.text ?? text}
        />
      </span>
    </span>
  )
}

export { SliderBubble }
