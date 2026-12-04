"use client"

import { DemoFrame } from "./demo-frame"
import * as React from "react"
import {
  Drawer as BottomSheet,
  DrawerBackdrop as BottomSheetBackdrop,
  DrawerClose as BottomSheetClose,
  DrawerContent as BottomSheetContent,
  DrawerDescription as BottomSheetDescription,
  DrawerHandle as BottomSheetHandle,
  DrawerTitle as BottomSheetTitle,
  DrawerTrigger as BottomSheetTrigger,
} from "@ui-sdk/react/drawer"
import { MinusIcon, PlusIcon, XIcon } from "lucide-react"
const goal = { initial: 350, min: 200, max: 400, step: 10 }

function Example() {
  const [calories, setCalories] = React.useState(goal.initial)
  return (
    <BottomSheet side="bottom">
      <BottomSheetTrigger>Open Bottom Sheet</BottomSheetTrigger>
      <BottomSheetBackdrop />
      <BottomSheetContent>
        <div data-slot="drawer-header">
          <BottomSheetHandle aria-label="Resize sheet" />
          <div data-slot="drawer-heading">
            <div data-slot="stack">
              <BottomSheetTitle>Move goal</BottomSheetTitle>
              <BottomSheetDescription>Set your daily activity goal.</BottomSheetDescription>
            </div>
            <BottomSheetClose aria-label="Close sheet">
              <XIcon aria-hidden="true" />
            </BottomSheetClose>
          </div>
        </div>

        <div data-slot="drawer-body">
          <div data-slot="row">
            <button
              type="button"
              aria-label="Decrease"
              disabled={calories <= goal.min}
              onClick={() => setCalories(calories - goal.step)}
            >
              <MinusIcon aria-hidden="true" />
            </button>
            <div data-slot="stack">
              <div aria-live="polite">{calories}</div>
              <div data-slot="hint">Calories/day</div>
            </div>
            <button
              type="button"
              aria-label="Increase"
              disabled={calories >= goal.max}
              onClick={() => setCalories(calories + goal.step)}
            >
              <PlusIcon aria-hidden="true" />
            </button>
          </div>
        </div>
        <div data-slot="drawer-footer">
          <BottomSheetClose data-variant="solid" value="submit">
            Submit
          </BottomSheetClose>
          <BottomSheetClose>Cancel</BottomSheetClose>
        </div>
      </BottomSheetContent>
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
