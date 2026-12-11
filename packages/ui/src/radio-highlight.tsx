"use client"

import { useLayoutEffect, useRef } from "react"

function SelectionHighlight({
  kind = "radio"
}: {
  kind?: "radio" | "radio-card" | "toggle"
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const highlight = ref.current
    const group = highlight?.parentElement
    if (!highlight || !group) return

    const item = {
      radio: "[data-radio-option]",
      "radio-card": '[data-slot="card"]',
      toggle: '[data-slot="toggle"]'
    }[kind]
    const checked = kind === "toggle" ? "data-pressed" : "data-checked"
    const chosen =
      kind === "toggle"
        ? `${item}[${checked}]`
        : `${item}:has(> [data-slot="radio"][${checked}])`
    const ready = `data-${kind}-highlight-ready`
    let selected: HTMLElement | null = null
    const place = () => {
      const row = group.querySelector<HTMLElement>(`:scope > ${chosen}`)
      if (selected !== row)
        highlight.toggleAttribute("data-glide", !!selected && !!row)
      selected = row
      if (row) {
        const x = kind === "radio" ? 0 : row.offsetLeft
        highlight.style.translate = `${x}px ${row.offsetTop}px`
        if (kind !== "radio") highlight.style.width = `${row.offsetWidth}px`
        highlight.style.height = `${row.offsetHeight}px`
      }
      group.toggleAttribute(ready, !!row)
    }

    const resize = new ResizeObserver(place)
    const observeRows = () => {
      resize.disconnect()
      resize.observe(group)
      for (const row of group.querySelectorAll(`:scope > ${item}`))
        resize.observe(row)
      place()
    }
    const mutation = new MutationObserver((records) => {
      if (records.some(({ type }) => type === "childList")) observeRows()
      else place()
    })
    mutation.observe(group, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [checked]
    })
    observeRows()

    return () => {
      mutation.disconnect()
      resize.disconnect()
      group.removeAttribute(ready)
    }
  }, [kind])

  return <span ref={ref} data-slot={`${kind}-highlight`} aria-hidden="true" />
}

export { SelectionHighlight }
