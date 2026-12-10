import { useState } from "react"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Select,
} from "@oncesaid/ui"

const sides = [
  { value: "top", label: "Top" },
  { value: "right", label: "Right" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
]

const aligns = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
]

type Side = "top" | "right" | "bottom" | "left"
type Align = "start" | "center" | "end"

export default function Demo() {
  const [side, setSide] = useState<Side>("bottom")
  const [align, setAlign] = useState<Align>("center")

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <Select
          label="Side"
          options={sides}
          value={side}
          onValueChange={(next) => next && setSide(next as Side)}
        />
        <Select
          label="Align"
          options={aligns}
          value={align}
          onValueChange={(next) => next && setAlign(next as Align)}
        />
      </div>
      <Popover>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverContent side={side} align={align}>
          <PopoverTitle>Placement</PopoverTitle>
          <PopoverDescription>
            The popover opens on the {side} and aligns to the {align}.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  )
}
