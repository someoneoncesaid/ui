"use client"

import type { ComponentProps, KeyboardEvent, ReactNode } from "react"
import {
  Accordion as AccordionPrimitive,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger
} from "@ui-sdk/react/accordion"
import { ChevronDownIcon } from "./icons"

export type AccordionItemData = {
  value: string
  title: ReactNode
  content?: ReactNode
  disabled?: boolean
}

export type AccordionProps = ComponentProps<typeof AccordionPrimitive> & {
  /** 项目列表 */
  items?: AccordionItemData[]
}

export function Accordion({
  items,
  children,
  onKeyDown,
  ...props
}: AccordionProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return
    const target = event.target
    if (
      !(target instanceof HTMLElement) ||
      !target.matches('[data-slot="accordion-trigger"]')
    )
      return
    const root = event.currentTarget
    if (target.closest('[data-slot="accordion"]') !== root) return
    const triggers = [
      ...root.querySelectorAll<HTMLElement>(
        '[data-slot="accordion-trigger"]:not([data-disabled])'
      )
    ].filter((trigger) => trigger.closest('[data-slot="accordion"]') === root)
    if (!triggers.length) return
    const current = triggers.indexOf(target)
    let next
    if (event.key === "Home") next = 0
    else if (event.key === "End") next = triggers.length - 1
    else if (event.key === "ArrowDown") next = (current + 1) % triggers.length
    else if (event.key === "ArrowUp")
      next = (Math.max(current, 0) - 1 + triggers.length) % triggers.length
    else return
    event.preventDefault()
    triggers[next].focus()
  }
  if (children || !items) {
    return (
      <AccordionPrimitive {...props} onKeyDown={handleKeyDown}>
        {children}
      </AccordionPrimitive>
    )
  }

  return (
    <AccordionPrimitive {...props} onKeyDown={handleKeyDown}>
      {items.map((item) => (
        <AccordionItem
          key={item.value}
          value={item.value}
          disabled={item.disabled}
        >
          <AccordionHeader>
            <AccordionTrigger>
              <span data-slot="accordion-label">{item.title}</span>
              <ChevronDownIcon />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <div data-slot="accordion-copy">{item.content}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </AccordionPrimitive>
  )
}

export { AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger }
