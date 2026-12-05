"use client"

import { DemoFrame } from "./demo-frame"
import { Rating, RatingItem } from "@ui-sdk/react/rating"
import { StarIcon } from "lucide-react"

function Example() {
  return (
    <div data-slot="rating-field">
      <span data-slot="rating-label">Rate your experience</span>
      <Rating
        aria-label="Rate your experience"
        defaultValue={3}
        render={(props, state) => (
          <div data-slot="rating-row">
            <div {...props} />
            <span data-slot="rating-value" aria-hidden="true">
              {(state.highlighted ?? state.value)
                ? `${state.highlighted ?? state.value} out of 5`
                : "Not rated"}
            </span>
          </div>
        )}
      >
        <RatingItem>
          <StarIcon aria-hidden="true" strokeWidth={1.75} />
        </RatingItem>
      </Rating>
    </div>
  )
}

function Demo() {
  return (
    <DemoFrame name="rating">
      <Example />
    </DemoFrame>
  )
}

export { Example, Demo as default }
