"use client"

import { useLayoutEffect, useRef } from "react"

function TokenMotion() {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const layer = ref.current
    const editor = layer?.parentElement?.querySelector(
      '[data-slot="token-input-editor"]'
    )
    if (!layer || !editor) return

    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const tokens = new Map<
      Element,
      {
        label: string
        left: number
        top: number
        width: number
        height: number
      }
    >()
    const update = (animate: boolean) => {
      const bounds = layer.getBoundingClientRect()
      const current = new Set(
        editor.querySelectorAll('[data-slot="token-input-token"]')
      )
      for (const [token, snapshot] of tokens) {
        if (current.has(token)) continue
        tokens.delete(token)
        if (!animate || preference.matches || !snapshot.width) continue
        const ghost = document.createElement("span")
        ghost.dataset.slot = "token-exit"
        ghost.textContent = snapshot.label
        Object.assign(ghost.style, {
          left: `${snapshot.left}px`,
          top: `${snapshot.top}px`,
          width: `${snapshot.width}px`,
          height: `${snapshot.height}px`
        })
        layer.append(ghost)
        const exit = ghost.animate(
          [
            { opacity: 1 },
            { opacity: 0, scale: 0.8, translate: "0 -4px", filter: "blur(2px)" }
          ],
          { duration: 140, easing: "ease-out", fill: "both" }
        )
        exit.onfinish = () => ghost.remove()
      }
      for (const token of current) {
        const rect = token.getBoundingClientRect()
        if (animate && !preference.matches && !tokens.has(token)) {
          token.animate(
            [
              {
                opacity: 0,
                scale: 0.8,
                translate: "0 4px",
                filter: "blur(2px)"
              },
              { opacity: 1, scale: 1 }
            ],
            { duration: 240, easing: "cubic-bezier(.16,1,.3,1)" }
          )
        }
        tokens.set(token, {
          label: token.textContent ?? "",
          left: rect.left - bounds.left,
          top: rect.top - bounds.top,
          width: rect.width,
          height: rect.height
        })
      }
    }
    const mutations = new MutationObserver(() => update(true))
    mutations.observe(editor, {
      childList: true,
      subtree: true,
      characterData: true
    })
    const resize = new ResizeObserver(() => update(false))
    resize.observe(editor)
    const clear = () => layer.replaceChildren()
    preference.addEventListener("change", clear)
    update(false)
    return () => {
      mutations.disconnect()
      resize.disconnect()
      preference.removeEventListener("change", clear)
      clear()
    }
  }, [])

  return <span data-slot="token-motion" ref={ref} aria-hidden="true" />
}

export { TokenMotion }
