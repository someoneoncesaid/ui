"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Slider as SliderPrimitive,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider"
import { Field, FieldLabel } from "@ui-sdk/react/field"

export type SliderProps = ComponentProps<typeof SliderPrimitive> & {
  label?: ReactNode
  showValue?: boolean
}

export function Slider({
  label,
  showValue = false,
  children,
  ...props
}: SliderProps) {
  const control = (
    <SliderPrimitive {...props}>
      {children ?? (
        <>
          {label || showValue ? (
            <div data-slot="row">
              {label ? <FieldLabel>{label}</FieldLabel> : null}
              {showValue ? <SliderValue /> : null}
            </div>
          ) : null}
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </>
      )}
    </SliderPrimitive>
  )

  if (!label) return control

  return <Field>{control}</Field>
}

export {
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
}
