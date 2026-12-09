import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@oncesaid/ui"
import { ColorPickerPanel } from "./color-picker"

export default function Demo() {
  const [value, setValue] = useState("#0ea5e9")

  return (
    <Popover>
      <PopoverTrigger data-color-picker-trigger="">
        <span
          data-slot="color-picker-trigger-swatch"
          style={{ backgroundColor: value }}
          aria-hidden="true"
        />
        Brand color
      </PopoverTrigger>
      <PopoverContent
        data-color-picker-popover=""
        aria-label="Choose brand color"
        align="start"
        sideOffset={4}
      >
        <ColorPickerPanel value={value} setValue={setValue} />
      </PopoverContent>
    </Popover>
  )
}
