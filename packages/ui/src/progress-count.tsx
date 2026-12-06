"use client"

import { useLayoutEffect, useRef } from "react"

function ProgressCount({
  percent,
  text
}: {
  percent: number | null
  text: string
}) {
  const count = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const node = count.current!
    if (percent === null || text !== `${Math.round(percent)}%`) return
    const root = node.closest('[data-slot="progress"]')!
    const track = root.querySelector<HTMLElement>(
      '[data-slot="progress-track"]'
    )!
    const indicator = root.querySelector<HTMLElement>("[data-progress-motion]")!
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const started = performance.now()
    let frame = 0
    const sync = () => {
      cancelAnimationFrame(frame)
      if (reduced.matches || !track.checkVisibility()) {
        node.textContent = text
        return
      }
      const box = track.getBoundingClientRect()
      const fill = indicator.getBoundingClientRect()
      if (!fill.width) {
        node.textContent = text
        return
      }
      const style = getComputedStyle(track)
      const border = (track.clientLeft * box.width) / track.offsetWidth
      const distance =
        style.direction === "rtl"
          ? box.right - border - fill.left
          : fill.right - box.left - border
      const visible = Math.min(100, Math.max(0, (distance / fill.width) * 100))
      const shown = `${Math.round(visible)}%`
      if (node.textContent !== shown) node.textContent = shown
      if (
        performance.now() - started < 480 &&
        Math.abs(visible - percent) > 0.01
      )
        frame = requestAnimationFrame(sync)
    }
    sync()
    reduced.addEventListener("change", sync)
    return () => {
      cancelAnimationFrame(frame)
      reduced.removeEventListener("change", sync)
    }
  }, [percent, text])
  return (
    <span ref={count} data-slot="progress-count">
      {text}
    </span>
  )
}

export { ProgressCount }
