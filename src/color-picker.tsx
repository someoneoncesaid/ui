"use client"

import type { ComponentProps } from "react"
import { ColorPickerSwatches as ColorPickerSwatchesPrimitive } from "@ui-sdk/react/color-picker"

function ColorPickerSwatches({
  onFocus,
  ...props
}: ComponentProps<typeof ColorPickerSwatchesPrimitive>) {
  return (
    <ColorPickerSwatchesPrimitive
      {...props}
      onFocus={(event) => {
        onFocus?.(event)
        if (event.defaultPrevented) return
        const list = event.currentTarget
        const bounds = list.getBoundingClientRect()
        const focused = event.target.getBoundingClientRect()
        const ratio = bounds.width / list.offsetWidth
        if (focused.right > bounds.right - 4)
          list.scrollLeft += (focused.right - bounds.right + 4) / ratio
        else if (focused.left < bounds.left + 4)
          list.scrollLeft += (focused.left - bounds.left - 4) / ratio
      }}
    />
  )
}

export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatchItem
} from "@ui-sdk/react/color-picker"
export { ColorPickerSwatches }
export { formatColor, parseColor, type ColorFormat } from "@ui-sdk/react/color"
