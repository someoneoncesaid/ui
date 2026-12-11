"use client"

import { useLayoutEffect, useRef, type ComponentProps } from "react"
import { Field as FieldPrimitive } from "@ui-sdk/react/field"
import { mergeProps } from "@ui-sdk/react/primitive"

const errorSlot = '[data-slot="field-error"]'

export function Field({ ref, ...props }: ComponentProps<typeof FieldPrimitive>) {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const field = root.current
    if (!field) return

    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const heights = new Map<Element, number>()
    const exits = new Map<HTMLElement, Animation>()
    const clearExits = () => {
      for (const [copy, animation] of exits) {
        animation.cancel()
        copy.remove()
      }
      exits.clear()
    }
    const resize = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        if (target.parentElement === field && target instanceof HTMLElement)
          heights.set(target, Math.max(target.offsetHeight, target.scrollHeight))
      }
    })
    const observe = (error: Element) => {
      if (error instanceof HTMLElement) heights.set(error, Math.max(error.offsetHeight, error.scrollHeight))
      resize.observe(error)
    }
    for (const error of field.querySelectorAll(`:scope > ${errorSlot}`))
      observe(error)

    const changes = new MutationObserver((records) => {
      const added = records.flatMap(({ addedNodes }) =>
        Array.from(addedNodes).filter(
          (node): node is Element => node instanceof Element && node.matches(errorSlot)
        )
      )
      const removed = records.flatMap(({ removedNodes }) =>
        Array.from(removedNodes).filter(
          (node): node is Element => node instanceof Element &&
            heights.has(node) && node.parentElement !== field
        )
      )
      if (added.length) clearExits()
      const replacement = added.length === 1 ? added[0] : undefined
      if (replacement instanceof HTMLElement && removed.length === 1) {
        const height = heights.get(removed[0])
        if (height) {
          replacement.style.setProperty("--field-error-from", `${height}px`)
          replacement.style.setProperty("--field-error-gap-from", "0px")
        }
      }
      for (const error of added) observe(error)

      for (const { removedNodes, nextSibling } of records) {
        for (const node of removedNodes) {
          if (
            !(node instanceof Element) ||
            !heights.has(node) ||
            node.parentElement === field
          )
            continue
          const height = heights.get(node) ?? 0
          heights.delete(node)
          resize.unobserve(node)
          if (!height || added.length || preference.matches) continue

          const copy = field.ownerDocument.createElement("div")
          copy.dataset.slot = "field-error-exit"
          copy.setAttribute("aria-hidden", "true")
          copy.inert = true
          copy.textContent = node.textContent
          const anchor = nextSibling?.parentNode === field ? nextSibling : null
          field.insertBefore(copy, anchor)
          const gap = parseFloat(getComputedStyle(field).rowGap) || 0
          const animation = copy.animate(
            [
              { blockSize: `${height}px`, opacity: 1 },
              {
                blockSize: "0px",
                marginBlockStart: `${-gap}px`,
                opacity: 0,
                translate: "0 -0.35em",
                filter: "blur(2px)"
              }
            ],
            { duration: 240, easing: "cubic-bezier(.2,0,.2,1)", fill: "both" }
          )
          exits.set(copy, animation)
          animation.onfinish = () => {
            exits.delete(copy)
            copy.remove()
          }
        }
      }
    })
    changes.observe(field, { childList: true })
    preference.addEventListener("change", clearExits)
    return () => {
      changes.disconnect()
      resize.disconnect()
      preference.removeEventListener("change", clearExits)
      clearExits()
    }
  }, [])

  return <FieldPrimitive {...mergeProps(props, { ref }, { ref: root })} />
}

export {
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  useFieldControl,
} from "@ui-sdk/react/field"
