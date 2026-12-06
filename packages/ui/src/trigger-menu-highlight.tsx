"use client"

import { useLayoutEffect, useRef } from "react"

function TriggerMenuHighlight({
  listSlot = "trigger-menu-list",
  itemSlot = "trigger-menu-item",
  itemSelector,
  highlightSlot = "trigger-menu-highlight"
}: {
  listSlot?: string | null
  itemSelector?: string
  itemSlot?: string
  highlightSlot?: string
}) {
  const highlight = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const mark = highlight.current!
    const root = mark.parentElement!
    const list =
      listSlot === null
        ? root
        : root.querySelector<HTMLElement>(`[data-slot="${listSlot}"]`)
    if (!list) return
    let frame = 0
    const measure = () => {
      frame = 0
      const item = Array.from(
        list.querySelectorAll<HTMLElement>(
          itemSelector ?? `[data-slot="${itemSlot}"][data-highlighted]`
        )
      ).find(
        (candidate) =>
          listSlot !== null ||
          candidate.closest('[data-slot="menu-content"]') === root
      )
      if (!item) {
        root.removeAttribute("data-moving-highlight")
        mark.style.opacity = "0"
        return
      }
      const bounds = root.getBoundingClientRect()
      const row = item.getBoundingClientRect()
      const clip = list.getBoundingClientRect()
      const scale = bounds.width / root.offsetWidth
      const shown = row.bottom > clip.top && row.top < clip.bottom
      root.toggleAttribute("data-moving-highlight", shown)
      mark.style.opacity = shown ? "1" : "0"
      if (!shown) return
      mark.style.translate = `0 ${(row.top - bounds.top) / scale - root.clientTop + root.scrollTop}px`
      mark.style.left = `${(row.left - bounds.left) / scale - root.clientLeft + root.scrollLeft}px`
      mark.style.width = `${row.width / scale}px`
      mark.style.height = `${row.height / scale}px`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const mutation = new MutationObserver(schedule)
    mutation.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-highlighted", "hidden"]
    })
    const resize = new ResizeObserver(schedule)
    resize.observe(root)
    resize.observe(list)
    list.addEventListener("scroll", schedule, { passive: true })
    measure()
    return () => {
      cancelAnimationFrame(frame)
      mutation.disconnect()
      resize.disconnect()
      list.removeEventListener("scroll", schedule)
      root.removeAttribute("data-moving-highlight")
    }
  }, [listSlot, itemSlot, itemSelector])
  return <div ref={highlight} data-slot={highlightSlot} aria-hidden="true" />
}

export { TriggerMenuHighlight }
