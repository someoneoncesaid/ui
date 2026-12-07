"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Carousel as CarouselPrimitive,
  CarouselContent,
  CarouselItem,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport
} from "@ui-sdk/react/carousel"
import { CarouselVisuals } from "./carousel-visuals"
import { ChevronLeftIcon, ChevronRightIcon } from "./icons"

export type CarouselProps = ComponentProps<typeof CarouselPrimitive> & {
  /** 项目列表 */
  items?: ReactNode[]
  /** 标签 */
  label?: string
}

export function Carousel({ items, label, children, ...props }: CarouselProps) {
  if (children || !items) {
    return <CarouselPrimitive {...props}>{children}</CarouselPrimitive>
  }

  return (
    <CarouselPrimitive
      align="center"
      {...props}
      aria-label={label ?? props["aria-label"]}
      data-carousel-items=""
    >
      <CarouselVisuals />
      <CarouselViewport>
        <CarouselContent>
          {items.map((item, index) => (
            <CarouselItem key={index}>
              <div data-slot="tile">{item}</div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <div data-slot="carousel-controls">
        <CarouselIndicatorGroup aria-label="Choose slide">
          {items.map((_, index) => (
            <CarouselIndicator
              key={index}
              page={index + 1}
              aria-label={`Go to slide ${index + 1}`}
            >
              <span data-slot="carousel-dot" />
            </CarouselIndicator>
          ))}
        </CarouselIndicatorGroup>
        <div data-slot="carousel-arrows">
          <CarouselPrevious aria-label="Previous slide">
            <ChevronLeftIcon />
          </CarouselPrevious>
          <CarouselNext aria-label="Next slide">
            <ChevronRightIcon />
          </CarouselNext>
        </div>
      </div>
    </CarouselPrimitive>
  )
}

export {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport
}
