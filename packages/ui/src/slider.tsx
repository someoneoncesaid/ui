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
import { formatNumber } from "@ui-sdk/react/number"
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
  const configuredValue = props.value ?? props.defaultValue
  const thumbCount = Array.isArray(configuredValue) ? Math.max(1, configuredValue.length) : 1
  const control = (
    <SliderPrimitive {...props}>
      {children ?? (
        <>
          {label || showValue ? (
            <div data-slot="row">
              {label ? <FieldLabel>{label}</FieldLabel> : null}
              {showValue ? (
                <SliderValue>
                  {({ value, text }) =>
                    typeof value === "number" ? (
                      <RollingNumber value={value} text={text} />
                    ) : (
                      text
                    )
                  }
                </SliderValue>
              ) : null}
            </div>
          ) : null}
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              {Array.from({ length: thumbCount }, (_, index) => (
                <SliderThumb
                  key={index}
                  index={index}
                  aria-label={
                    thumbCount === 2
                      ? (index === 0 ? "Minimum" : "Maximum")
                      : thumbCount > 2 ? `Value ${index + 1}` : undefined
                  }
                  data-slider-default=""
                >
                  {({ thumbValue, percent }) => (
                    <SliderBubble
                      value={thumbValue}
                      percent={percent}
                      text={formatNumber(thumbValue, props.locale, props.format)}
                    />
                  )}
                </SliderThumb>
              ))}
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
