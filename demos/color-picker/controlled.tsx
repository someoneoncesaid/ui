import { useState } from "react"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState("#0ea5e9")

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setValue("#663399")}
        >
          Use purple
        </ThemeButton>
        <span data-slot="hint">Current value: {value}</span>
      </div>
      <ColorPicker
        aria-label="Theme color"
        value={value}
        onValueChange={setValue}
        onValueCommit={(next, details) =>
          log(`Committed ${next} (${details.reason})`)
        }
      >
        <ColorPickerArea>
          <ColorPickerAreaThumb />
        </ColorPickerArea>
        <ColorPickerSlider channel="hue">
          <ColorPickerSliderThumb />
        </ColorPickerSlider>
        <ColorPickerInput aria-label="Hex" />
      </ColorPicker>
    </div>
  )
}
