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
    const panels = new Map<HTMLElement, HTMLElement>()
    const contents = '[data-slot="menu-content"]'
    const measureHighlight = (
      root: HTMLElement,
      list: HTMLElement,
      mark: HTMLElement
    ) => {
      const item = Array.from(
        list.querySelectorAll<HTMLElement>(
          itemSelector ?? `[data-slot="${itemSlot}"][data-highlighted]`
        )
      ).find(
        (candidate) =>
          listSlot !== null ||
          candidate.closest(contents) === root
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
      if (!scale) return
      const shown = row.bottom > clip.top && row.top < clip.bottom
      root.toggleAttribute("data-moving-highlight", shown)
      mark.style.opacity = shown ? "1" : "0"
      if (!shown) return
      mark.style.translate = `0 ${(row.top - bounds.top) / scale - root.clientTop + root.scrollTop}px`
      mark.style.left = `${(row.left - bounds.left) / scale - root.clientLeft + root.scrollLeft}px`
      mark.style.width = `${row.width / scale}px`
      mark.style.height = `${row.height / scale}px`
    }
    const measure = () => {
      frame = 0
      measureHighlight(root, list, mark)
      if (listSlot !== null) return

      for (const [panel, highlight] of panels) {
        if (root.contains(panel)) continue
        highlight.remove()
        panel.removeAttribute("data-menu-moving")
        panel.removeAttribute("data-moving-highlight")
        resize.unobserve(panel)
        panels.delete(panel)
      }
      for (const panel of root.querySelectorAll<HTMLElement>(contents)) {
        let highlight = panels.get(panel)
        if (!highlight) {
          if (panel.hasAttribute("data-menu-moving")) continue
          highlight = mark.ownerDocument.createElement("div")
          highlight.dataset.slot = highlightSlot
          highlight.setAttribute("aria-hidden", "true")
          panel.setAttribute("data-menu-moving", "")
          panel.prepend(highlight)
          panels.set(panel, highlight)
          resize.observe(panel)
        }
        measureHighlight(panel, panel, highlight)
      }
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
    list.addEventListener("scroll", schedule, { capture: true, passive: true })
    measure()
    return () => {
      cancelAnimationFrame(frame)
      mutation.disconnect()
      resize.disconnect()
      list.removeEventListener("scroll", schedule, true)
      for (const [panel, highlight] of panels) {
        highlight.remove()
        panel.removeAttribute("data-menu-moving")
        panel.removeAttribute("data-moving-highlight")
      }
      root.removeAttribute("data-moving-highlight")
    }
  }, [listSlot, itemSlot, itemSelector])
  return <div ref={highlight} data-slot={highlightSlot} aria-hidden="true" />
}

export { TriggerMenuHighlight }
