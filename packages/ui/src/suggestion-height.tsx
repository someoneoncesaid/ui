"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

function SuggestionHeight({
  children,
  slot = "autocomplete-frame"
}: {
  children: ReactNode
  slot?: string
}) {
  const frame = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const host = frame.current!
    const content = inner.current!
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const ease = getComputedStyle(host).getPropertyValue("--ease-spring").trim()
    let previous = parseFloat(getComputedStyle(content).height)
    let visible = host.checkVisibility()
    let animation: Animation | undefined
    const reset = () => {
      animation?.cancel()
      animation = undefined
      host.style.height = ""
      host.removeAttribute("data-height-moving")
    }
    const resize = new ResizeObserver(([entry]) => {
      const next = entry.borderBoxSize[0].blockSize
      const shown = host.checkVisibility()
      const current = parseFloat(getComputedStyle(host).height)
      const from = animation ? current : previous
      previous = next
      const animate =
        shown && visible && !reduced.matches && Math.abs(from - next) > 0.5
      visible = shown
      reset()
      if (!animate) return
      host.style.height = `${next}px`
      host.setAttribute("data-height-moving", "")
      animation = host.animate(
        [{ height: `${from}px` }, { height: `${next}px` }],
        { duration: 400, easing: ease, fill: "both" }
      )
      const movement = animation
      movement.onfinish = () => {
        if (animation === movement) reset()
      }
    })
    resize.observe(content)
    reduced.addEventListener("change", reset)
    return () => {
      resize.disconnect()
      reduced.removeEventListener("change", reset)
      reset()
    }
  }, [])
  return (
    <div ref={frame} data-slot={slot}>
      <div ref={inner}>{children}</div>
    </div>
  )
}

export { SuggestionHeight }
