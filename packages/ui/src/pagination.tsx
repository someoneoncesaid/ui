"use client"

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type Ref
} from "react"
import {
  Pagination as PaginationPrimitive,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious
} from "@ui-sdk/react/pagination"
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion
} from "motion/react"
import type { PaginationRangeItem } from "@ui-sdk/core/pagination"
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
      const selected = list.querySelector<HTMLElement>(
        'li:not([inert]) [aria-current="page"]'
      )
      if (!selected) {
        list.removeAttribute("data-mark-ready")
        return
      }
      indicator.style.transition = instant ? "none" : ""
      const item = selected.closest("li")
      if (!item) return
      indicator.style.left = `${item.offsetLeft + selected.offsetLeft}px`
      indicator.style.top = `${item.offsetTop + selected.offsetTop}px`
      indicator.style.width = `${selected.offsetWidth}px`
      indicator.style.height = `${selected.offsetHeight}px`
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
      attributeFilter: ["aria-current", "inert"]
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

function PaginationWindow({
  items,
  page
}: {
  items: PaginationRangeItem[]
  page: number
}) {
  const reduced = useReducedMotion()
  const [previous, setPrevious] = useState({ page, direction: "none" })
  const direction =
    page === previous.page
      ? previous.direction
      : page > previous.page
        ? "forward"
        : "backward"
  if (page !== previous.page) setPrevious({ page, direction })

  const pages = items.map((item) => (
    <PaginationWindowItem
      key={item}
      item={item}
      direction={direction}
      range={items.join(",")}
      reduced={!!reduced}
    />
  ))

  return reduced ? (
    pages
  ) : (
    <AnimatePresence initial={false} mode="popLayout" custom={direction}>
      {pages}
    </AnimatePresence>
  )
}

function PaginationWindowItem({
  item,
  direction,
  range,
  reduced,
  ref
}: {
  item: PaginationRangeItem
  direction: string
  range: string
  reduced: boolean
  ref?: Ref<HTMLLIElement>
}) {
  const present = useIsPresent()

  return (
    <PaginationItem
      ref={ref}
      inert={!present}
      aria-hidden={!present || undefined}
      data-pagination-window-item={direction}
      render={
        <motion.li
          layout={reduced ? false : "position"}
          layoutDependency={range}
          variants={{
            exit: (next: string) => ({
              opacity: 0,
              x: `calc(var(--pagination-direction, 1) * ${next === "backward" ? "112%" : "-112%"})`,
              transition: {
                opacity: { duration: 0.1 },
                x: { type: "spring", visualDuration: 0.4, bounce: 0 }
              }
            })
          }}
          exit="exit"
          transition={{
            layout: { type: "spring", visualDuration: 0.4, bounce: 0 }
          }}
        />
      }
    >
      {typeof item === "number" ? (
        <PaginationLink data-variant="ghost" page={item} />
      ) : (
        <PaginationEllipsis>
          <EllipsisIcon />
        </PaginationEllipsis>
      )}
    </PaginationItem>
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
        {({ items, page }) => (
          <>
            <PaginationMark />
            <PaginationItem>
              <PaginationPrevious data-variant="ghost">
                <ChevronLeftIcon />
                <span data-slot="visually-hidden">Previous</span>
              </PaginationPrevious>
            </PaginationItem>
            <PaginationWindow items={items} page={page} />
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
