"use client"

import { useLayoutEffect, useRef } from "react"

const frequency = (2 * Math.PI) / (0.26 * 1.2)
const waveFrames = Array.from({ length: 31 }, (_, index) => {
  const time = (index / 30) * 0.5
  return {
    scale: index === 30 ? 1 : 1 + 9 * time * Math.exp(-frequency * time)
  }
})

function RatingWave() {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const group = ref.current?.closest('[data-slot="rating"]')
    if (!group) return

    const selected = () =>
      group.querySelector('[data-slot="rating-radio"][aria-checked="true"]') ??
      group.querySelector('[data-slot="rating-item"][data-checked]')
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    let previous = selected()
    let lastChange = -Infinity
    let animations: Animation[] = []

    const cancel = () => {
      for (const animation of animations) animation.cancel()
      animations = []
    }
    const observer = new MutationObserver(() => {
      const current = selected()
      if (current === previous) return
      previous = current
      cancel()
      const target = current?.closest('[data-slot="rating-item"]')
      if (
        !target ||
        target.matches("[data-disabled], [data-readonly]") ||
        preference.matches
      )
        return

      const now = performance.now()
      const wave = now - lastChange > 260
      lastChange = now
      const items = Array.from(
        group.querySelectorAll('[data-slot="rating-item"]')
      )
      const chosen = items.indexOf(target)
      for (const [index, item] of items.entries()) {
        if (wave ? index > chosen : item !== target) continue
        const timing = { duration: 500, delay: wave ? index * 35 : 0 }
        const glyph = item.querySelector(":scope > svg")
        if (glyph) animations.push(glyph.animate(waveFrames, timing))
        animations.push(
          item.animate(waveFrames, { ...timing, pseudoElement: "::before" })
        )
      }
    })
    observer.observe(group, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-checked", "aria-checked"]
    })
    preference.addEventListener("change", cancel)
    return () => {
      observer.disconnect()
      preference.removeEventListener("change", cancel)
      cancel()
    }
  }, [])

  return <span ref={ref} hidden />
}

export { RatingWave }
