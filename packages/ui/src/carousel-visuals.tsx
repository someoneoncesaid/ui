"use client"

import { useLayoutEffect, useRef } from "react"

function CarouselVisuals() {
  const marker = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const root = marker.current?.parentElement
    const content = root?.querySelector('[data-slot="carousel-content"]')
    if (!root || !content) return

    let frame = 0
    const measure = () => {
      frame = 0
      const slides = new Map(
        Array.from(
          content.querySelectorAll<HTMLElement>(':scope > [data-slot="carousel-item"]'),
          (slide) => [slide.id, slide] as const
        )
      )
      for (const indicator of root.querySelectorAll<HTMLElement>(
        '[data-slot="carousel-indicator"]'
      )) {
        const slideId = indicator.getAttribute("aria-controls")?.split(" ")[0]
        const slide = slideId ? slides.get(slideId) : undefined
        const progress = parseFloat(
          slide?.style.getPropertyValue("--carousel-item-progress") ?? ""
        )
        if (Number.isNaN(progress)) {
          indicator.style.removeProperty("--carousel-dot-width")
          continue
        }
        const distance = Math.min(1, Math.abs(progress))
        indicator.style.setProperty("--carousel-dot-width", `${22 - 16 * distance}px`)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const mutation = new MutationObserver(schedule)
    mutation.observe(content, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["id", "style"]
    })
    const indicators = new MutationObserver(schedule)
    indicators.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-controls"]
    })
    measure()
    return () => {
      cancelAnimationFrame(frame)
      mutation.disconnect()
      indicators.disconnect()
    }
  }, [])
  return <span hidden ref={marker} />
}

export { CarouselVisuals }
