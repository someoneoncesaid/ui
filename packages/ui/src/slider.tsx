"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Slider as SliderPrimitive,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "@ui-sdk/react/slider"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { SliderBubble } from "./slider-bubble"
import { RollingNumber } from "./rolling-number"

export type SliderProps = ComponentProps<typeof SliderPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 是否显示当前值 */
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
              {showValue ? (
                <SliderValue>
                  {(state) => (
                    <RollingNumber
                      value={
                        typeof state.value === "number"
                          ? state.value
                          : state.value[0]
                      }
                      text={state.text}
                    />
                  )}
                </SliderValue>
              ) : null}
            </div>
          ) : null}
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb data-slider-default="">
                {(state) => (
                  <SliderBubble
                    dragging={state.dragging}
                    percent={state.percent}
                  />
                )}
              </SliderThumb>
            </SliderTrack>
          </SliderControl>
        </>
      )}
    </SliderPrimitive>
  )

  if (!label) return control

  return <Field>{control}</Field>
}

export { SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue }
