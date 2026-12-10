import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "@oncesaid/ui"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useLog } from "../log"

const photos = ["Dunes", "Forest", "Glacier", "Canyon", "Meadow", "Harbor"]

export default function Demo() {
  const log = useLog()

  return (
    <Carousel
      aria-label="Photos"
      defaultPlaying
      interval={4000}
      onPlayingChange={(playing, details) =>
        log(`${playing ? "Playing" : "Stopped"} (${details.reason})`)
      }
    >
      <div data-slot="controls">
        <CarouselPlayToggle>
          {(state) => (state.playing ? "Pause" : "Play")}
        </CarouselPlayToggle>
      </div>
      <div data-slot="row">
        <CarouselPrevious aria-label="Previous slide">
          <ChevronLeft aria-hidden="true" />
        </CarouselPrevious>
        <CarouselViewport>
          <CarouselContent>
            {photos.map((photo) => (
              <CarouselItem key={photo}>
                <div data-slot="tile">{photo}</div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext aria-label="Next slide">
          <ChevronRight aria-hidden="true" />
        </CarouselNext>
      </div>
    </Carousel>
  )
}
