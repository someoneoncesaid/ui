import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@oncesaid/ui"
import { ChevronDown, ChevronUp } from "lucide-react"

const slides = [1, 2, 3, 4, 5]

export default function Demo() {
  return (
    <Carousel aria-label="Featured" orientation="vertical">
      <CarouselViewport>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide}>
              <div data-slot="tile">{slide}</div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <div data-slot="row">
        <CarouselPrevious aria-label="Previous slide">
          <ChevronUp aria-hidden="true" />
        </CarouselPrevious>
        <CarouselNext aria-label="Next slide">
          <ChevronDown aria-hidden="true" />
        </CarouselNext>
      </div>
    </Carousel>
  )
}
