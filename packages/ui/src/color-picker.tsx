"use client"

import type { ComponentProps } from "react"
import { ColorPickerSwatches as ColorPickerSwatchesPrimitive } from "@ui-sdk/react/color-picker"

import { contrastRatio, convertColor, formatColor, parseColor, toGamut } from "@ui-sdk/react/color"
import { RollingNumber } from "./rolling-number"

type ParsedColor = NonNullable<ReturnType<typeof parseColor>>
const white: ParsedColor = { space: "srgb", coords: [1, 1, 1], alpha: 1 }

function compositeColor(color: ParsedColor, background: ParsedColor): ParsedColor {
  const { coords, alpha } = convertColor(toGamut(color), "srgb")
  const blend = (index: number) =>
    (coords[index] ?? 0) * alpha + (background.coords[index] ?? 0) * (1 - alpha)
  return { space: "srgb", coords: [blend(0), blend(1), blend(2)], alpha: 1 }
}

function ColorPickerContrast({
  value,
  background = "#fff"
}: {
  value: string
  background?: string
}) {
  const color = parseColor(value)
  const backdrop = parseColor(background)
  if (!color || !backdrop) return null
  const base = compositeColor(backdrop, white)
  const foreground = compositeColor(color, base)
  const ratio = contrastRatio(foreground, base)
  const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "Fails"
  const tone = ratio >= 4.5 ? "pass" : ratio >= 3 ? "large" : "fail"
  const text = ratio.toFixed(2)

  return (
    <div data-slot="color-picker-contrast">
      <span data-slot="visually-hidden">{`Contrast ${text} to 1, ${grade}`}</span>
      <span
        data-slot="color-picker-contrast-sample"
        aria-hidden="true"
        style={{
          backgroundColor: formatColor(base, "srgb"),
          color: formatColor(foreground, "srgb")
        }}
      >
        Aa
      </span>
      <span data-slot="color-picker-contrast-ratio" aria-hidden="true">
        <RollingNumber value={ratio} text={`${text}:1`} />
      </span>
      <span data-slot="color-picker-contrast-caption" aria-hidden="true">
        against background
      </span>
      <span data-slot="color-picker-contrast-grade" data-tone={tone} aria-hidden="true">
        {grade}
      </span>
    </div>
  )
}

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
export { ColorPickerContrast, ColorPickerSwatches }
export { formatColor, parseColor, type ColorFormat } from "@ui-sdk/react/color"
