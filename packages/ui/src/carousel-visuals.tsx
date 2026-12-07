"use client"

import { useLayoutEffect, useRef } from "react"

function CarouselVisuals() {
  const marker = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const root = marker.current!.parentElement!
    const viewport = root.querySelector<HTMLElement>(
      '[data-slot="carousel-viewport"]'
    )!
    const content = root.querySelector<HTMLElement>(
      '[data-slot="carousel-content"]'
    )!
    let frame = 0
    const measure = () => {
      frame = 0
      const slides = [
        ...content.querySelectorAll<HTMLElement>(
          ':scope > [data-slot="carousel-item"]'
        )
      ]
      const bounds = viewport.getBoundingClientRect()
      const vertical = root.getAttribute("data-orientation") === "vertical"
      const center = vertical
        ? bounds.top + bounds.height / 2
        : bounds.left + bounds.width / 2
      const centers = slides.map((slide) => {
        const rect = slide.getBoundingClientRect()
        return vertical
          ? rect.top + rect.height / 2
          : rect.left + rect.width / 2
      })
      const step = Math.abs(
        (centers[1] ?? centers[0] + (vertical ? bounds.height : bounds.width)) -
          centers[0]
      )
      const indicators = [
        ...root.querySelectorAll<HTMLElement>(
          '[data-slot="carousel-indicator"]'
        )
      ]
      const distances = centers.map((position) =>
        Math.min(1, Math.abs(position - center) / (step || 1))
      )
      slides.forEach((slide, index) => {
        slide.style.setProperty(
          "--carousel-slide-scale",
          String(1 - distances[index] * 0.1)
        )
        slide.style.setProperty(
          "--carousel-slide-opacity",
          String(1 - distances[index] * 0.5)
        )
      })
      indicators.forEach((indicator, index) =>
        indicator.style.setProperty(
          "--carousel-dot-width",
          `${6 + 16 * (1 - (distances[index] ?? 1))}px`
        )
      )
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(viewport)
    resize.observe(content)
    const mutation = new MutationObserver(schedule)
    mutation.observe(content, { childList: true })
    mutation.observe(root, {
      attributes: true,
      attributeFilter: ["data-orientation", "dir"]
    })
    viewport.addEventListener("scroll", schedule, { passive: true })
    measure()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      mutation.disconnect()
      viewport.removeEventListener("scroll", schedule)
    }
  }, [])
  return <span hidden ref={marker} />
}

export { CarouselVisuals }
