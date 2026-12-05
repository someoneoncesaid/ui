"use client"

import type { ComponentProps, ReactNode } from "react"
import { Rating as RatingPrimitive, RatingItem } from "@ui-sdk/react/rating"
import { StarIcon } from "./icons"

export type RatingProps = ComponentProps<typeof RatingPrimitive> & {
  label?: ReactNode
  showValue?: boolean
}

export function Rating({
  label,
  showValue = false,
  max = 5,
  children,
  render,
  ...props
}: RatingProps) {
  const valueRender: typeof render = showValue
    ? (renderProps, state) => (
        <div data-slot="rating-row">
          <div {...renderProps} />
          <span data-slot="rating-value" aria-hidden="true">
            {state.highlighted ?? state.value
              ? `${state.highlighted ?? state.value} out of ${max}`
              : "Not rated"}
          </span>
        </div>
      )
    : render

  const control = (
    <RatingPrimitive {...props} max={max} render={valueRender}>
      {children ?? (
        <RatingItem>
          <StarIcon />
        </RatingItem>
      )}
    </RatingPrimitive>
  )

  if (!label) return control

  return (
    <div data-slot="rating-field">
      <span data-slot="rating-label">{label}</span>
      {control}
    </div>
  )
}

export { RatingItem }
