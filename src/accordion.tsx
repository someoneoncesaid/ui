"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Accordion as AccordionPrimitive,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion"
import { ChevronDownIcon } from "./icons"

export type AccordionItemData = {
  value: string
  title: ReactNode
  content?: ReactNode
  disabled?: boolean
}

export type AccordionProps = ComponentProps<typeof AccordionPrimitive> & {
  items?: AccordionItemData[]
}

export function Accordion({ items, children, ...props }: AccordionProps) {
  if (children || !items) {
    return <AccordionPrimitive {...props}>{children}</AccordionPrimitive>
  }

  return (
    <AccordionPrimitive {...props}>
      {items.map((item) => (
        <AccordionItem
          key={item.value}
          value={item.value}
          disabled={item.disabled}
        >
          <AccordionHeader>
            <AccordionTrigger>
              {item.title}
              <ChevronDownIcon />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.content}</AccordionPanel>
        </AccordionItem>
      ))}
    </AccordionPrimitive>
  )
}

export {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
}
