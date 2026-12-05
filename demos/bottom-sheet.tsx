"use client"

import { DemoFrame } from "./demo-frame"
import * as React from "react"
import { BottomSheet, BottomSheetClose } from "oncesaid-ui"

const goal = { initial: 350, min: 200, max: 400, step: 10 }

function Example() {
  const [calories, setCalories] = React.useState(goal.initial)
  return (
    <BottomSheet
      trigger="Open Bottom Sheet"
      title="Move goal"
      description="Set your daily activity goal."
      footer={
        <>
          <BottomSheetClose data-variant="solid" value="submit">
            Set Goal
          </BottomSheetClose>
          <BottomSheetClose>Cancel</BottomSheetClose>
        </>
      }
    >
      <div data-slot="row">
        <button
          type="button"
          aria-label="Decrease"
          disabled={calories <= goal.min}
          onClick={() => setCalories(calories - goal.step)}
        >
          −
        </button>
        <div data-slot="stack">
          <strong>{calories}</strong>
          <span data-slot="hint">Calories/day</span>
        </div>
        <button
          type="button"
          aria-label="Increase"
          disabled={calories >= goal.max}
          onClick={() => setCalories(calories + goal.step)}
        >
          +
        </button>
      </div>
    </BottomSheet>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="bottom-sheet">
      <Example />
    </DemoFrame>
  )
}
