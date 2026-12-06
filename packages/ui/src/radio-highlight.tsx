"use client"

import { useLayoutEffect, useRef } from "react"

function RadioHighlight() {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const highlight = ref.current
    const group = highlight?.parentElement
    if (!highlight || !group) return

    let selected: HTMLElement | null = null
    const place = () => {
      const row = group.querySelector<HTMLElement>(
        ':scope > [data-radio-option]:has(> [data-slot="radio"][data-checked])'
      )
      highlight.toggleAttribute(
        "data-glide",
        !!selected && !!row && selected !== row
      )
      selected = row
      if (row) {
        highlight.style.translate = `0 ${row.offsetTop}px`
        highlight.style.height = `${row.offsetHeight}px`
      }
      group.toggleAttribute("data-radio-highlight-ready", !!row)
    }

    const resize = new ResizeObserver(place)
    const observeRows = () => {
      resize.disconnect()
      resize.observe(group)
      for (const row of group.querySelectorAll(":scope > [data-radio-option]"))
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
      attributeFilter: ["data-checked"]
    })
    observeRows()

    return () => {
      mutation.disconnect()
      resize.disconnect()
      group.removeAttribute("data-radio-highlight-ready")
    }
  }, [])

  return <span ref={ref} data-slot="radio-highlight" aria-hidden="true" />
}

export { RadioHighlight }
