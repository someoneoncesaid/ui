import { useState } from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
  ThemeButton,
} from "@oncesaid/ui"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useLog } from "../log"

const slides = [1, 2, 3, 4, 5]

export default function Demo() {
  const log = useLog()
  const [page, setPage] = useState(1)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setPage(3)}
        >
          Go to slide 3
        </ThemeButton>
      </div>
      <Carousel
        aria-label="Featured"
        page={page}
        onPageChange={(next, details) => {
          setPage(next)
          log(`Page ${next} (${details.reason})`)
        }}
      >
        <div data-slot="row">
          <CarouselPrevious aria-label="Previous slide">
            <ChevronLeft aria-hidden="true" />
          </CarouselPrevious>
          <CarouselViewport>
            <CarouselContent>
              {slides.map((slide) => (
                <CarouselItem key={slide}>
                  <div data-slot="tile">{slide}</div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <CarouselNext aria-label="Next slide">
            <ChevronRight aria-hidden="true" />
          </CarouselNext>
        </div>
      </Carousel>
    </div>
  )
}
