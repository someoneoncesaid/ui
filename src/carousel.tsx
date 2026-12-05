"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Carousel as CarouselPrimitive,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel"
import { ChevronLeftIcon, ChevronRightIcon } from "./icons"

export type CarouselProps = ComponentProps<typeof CarouselPrimitive> & {
  items?: ReactNode[]
  label?: string
}

export function Carousel({ items, label, children, ...props }: CarouselProps) {
  if (children || !items) {
    return <CarouselPrimitive {...props}>{children}</CarouselPrimitive>
  }

  return (
    <CarouselPrimitive {...props} aria-label={label}>
      <div data-slot="row">
        <CarouselPrevious aria-label="Previous slide">
          <ChevronLeftIcon />
        </CarouselPrevious>
        <CarouselViewport>
          <CarouselContent>
            {items.map((item, index) => (
              <CarouselItem key={index}>
                <div data-slot="tile">{item}</div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext aria-label="Next slide">
          <ChevronRightIcon />
        </CarouselNext>
      </div>
    </CarouselPrimitive>
  )
}

export {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
}
