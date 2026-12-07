"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Rating as RatingPrimitive, RatingItem } from "@ui-sdk/react/rating"
import { StarIcon } from "./icons"
import { RatingWave } from "./rating-wave"

const ratingWord = {
  enter: (direction: number) => ({
    opacity: 0,
    y: `${direction * 0.3}em`,
    filter: "blur(4px)"
  }),
  center: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] as const }
  },
  exit: (direction: number) => ({
    opacity: 0,
    y: `${direction * -0.25}em`,
    filter: "blur(2px)",
    transition: { duration: 0.1 }
  })
}

function RatingReadout({ value, max }: { value: number; max: number }) {
  const reduced = useReducedMotion()
  const [previous, setPrevious] = useState({ value, direction: 1 })
  const direction =
    value === previous.value
      ? previous.direction
      : value > previous.value
        ? 1
        : -1
  if (value !== previous.value) setPrevious({ value, direction })
  const text = value ? `${value} out of ${max}` : "Not rated"

  return (
    <span data-slot="rating-value" aria-hidden="true">
      <span data-slot="rating-value-sizer">Not rated</span>
      <span data-slot="rating-value-sizer">
        {max} out of {max}
      </span>
      <span data-slot="rating-value-sizer">
        {max - 0.5} out of {max}
      </span>
      <span data-slot="rating-value-words">
        {reduced ? (
          text
        ) : (
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            {text.split(/(\s+)/).map((word, index) => (
              <motion.span
                key={`${index}:${word}`}
                data-slot="rating-value-word"
                custom={direction}
                variants={ratingWord}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {word}
              </motion.span>
            ))}
          </AnimatePresence>
        )}
      </span>
    </span>
  )
}

export type RatingProps = ComponentProps<typeof RatingPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 是否显示当前值 */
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
          <RatingReadout
            value={state.highlighted ?? state.value ?? 0}
            max={max}
          />
        </div>
      )
    : render

  const control = (
    <RatingPrimitive {...props} max={max} render={valueRender}>
      {children ?? (
        <>
          <RatingItem>
            <StarIcon />
          </RatingItem>
          <RatingWave />
        </>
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
