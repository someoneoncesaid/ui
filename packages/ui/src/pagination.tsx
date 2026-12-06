"use client"

import { useLayoutEffect, useRef, type ComponentProps } from "react"
import {
  Pagination as PaginationPrimitive,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious
} from "@ui-sdk/react/pagination"
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "./icons"

export type PaginationProps = ComponentProps<typeof PaginationPrimitive> & {
  /** 标签 */
  label?: string
}

function PaginationMark() {
  const mark = useRef<HTMLLIElement>(null)

  useLayoutEffect(() => {
    const indicator = mark.current!
    const list = indicator.parentElement!
    const measure = (instant = false) => {
      const selected = list.querySelector<HTMLElement>('[aria-current="page"]')
      if (!selected) {
        list.removeAttribute("data-mark-ready")
        return
      }
      indicator.style.transition = instant ? "none" : ""
      const box = selected.getBoundingClientRect()
      const container = list.getBoundingClientRect()
      indicator.style.left = `${box.left - container.left + list.scrollLeft}px`
      indicator.style.top = `${box.top - container.top + list.scrollTop}px`
      indicator.style.width = `${box.width}px`
      indicator.style.height = `${box.height}px`
      list.setAttribute("data-mark-ready", "")
    }
    measure(true)
    const resize = new ResizeObserver(() => measure(true))
    resize.observe(list)
    const selection = new MutationObserver(() => measure())
    selection.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-current"]
    })
    return () => {
      resize.disconnect()
      selection.disconnect()
      list.removeAttribute("data-mark-ready")
    }
  }, [])

  return (
    <li
      ref={mark}
      data-slot="pagination-mark"
      role="presentation"
      aria-hidden="true"
    />
  )
}

export function Pagination({
  label = "Pagination",
  children,
  ...props
}: PaginationProps) {
  if (children) {
    return <PaginationPrimitive {...props}>{children}</PaginationPrimitive>
  }

  return (
    <PaginationPrimitive {...props} aria-label={label}>
      <PaginationList>
        {({ items }) => (
          <>
            <PaginationMark />
            <PaginationItem>
              <PaginationPrevious data-variant="ghost">
                <ChevronLeftIcon />
                <span data-slot="visually-hidden">Previous</span>
              </PaginationPrevious>
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === "number" ? (
                  <PaginationLink data-variant="ghost" page={item} />
                ) : (
                  <PaginationEllipsis>
                    <EllipsisIcon />
                  </PaginationEllipsis>
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext data-variant="ghost">
                <span data-slot="visually-hidden">Next</span>
                <ChevronRightIcon />
              </PaginationNext>
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </PaginationPrimitive>
  )
}

export {
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious
}
