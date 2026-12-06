"use client"

import { useLayoutEffect, useRef } from "react"

function ButtonGroupHighlight() {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const mark = ref.current
    const group = mark?.parentElement
    if (!mark || !group) return

    const segment =
      '[data-sink-button]:not(:disabled, [aria-disabled="true"], [data-disabled], [data-pending])'
    let hovered: Element | null = null
    let frame = 0
    const place = () => {
      frame = 0
      const button = (
        hovered?.parentElement === group && hovered.matches(segment)
          ? hovered
          : group.querySelector(`:scope > ${segment}:focus-visible`)
      ) as HTMLElement | null
      const visible = mark.hasAttribute("data-shown")
      mark.toggleAttribute("data-glide", visible && !!button)
      if (button) {
        mark.style.translate = `${button.offsetLeft}px ${button.offsetTop}px`
        mark.style.width = `${button.offsetWidth}px`
        mark.style.height = `${button.offsetHeight}px`
      }
      mark.toggleAttribute("data-shown", !!button)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place)
    }
    const hover = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const button =
        event.target instanceof Element ? event.target.closest(segment) : null
      hovered = button?.parentElement === group ? button : null
      schedule()
    }
    const leave = () => {
      hovered = null
      schedule()
    }
    const resize = new ResizeObserver(schedule)
    const observe = () => {
      resize.disconnect()
      resize.observe(group)
      for (const button of group.querySelectorAll(
        ":scope > [data-sink-button]"
      ))
        resize.observe(button)
      schedule()
    }
    const mutation = new MutationObserver(observe)
    mutation.observe(group, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "disabled",
        "aria-disabled",
        "data-disabled",
        "data-pending",
        "dir"
      ]
    })
    observe()
    group.addEventListener("pointerover", hover)
    group.addEventListener("pointerleave", leave)
    group.addEventListener("focusin", schedule)
    group.addEventListener("focusout", schedule)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      mutation.disconnect()
      group.removeEventListener("pointerover", hover)
      group.removeEventListener("pointerleave", leave)
      group.removeEventListener("focusin", schedule)
      group.removeEventListener("focusout", schedule)
    }
  }, [])

  return <span ref={ref} data-sink-group-highlight="" aria-hidden="true" />
}

export { ButtonGroupHighlight }
