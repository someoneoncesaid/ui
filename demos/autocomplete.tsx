"use client"

import { DemoFrame } from "./demo-frame"
import { Autocomplete } from "oncesaid-ui"

const fruits = [
  "Apple",
  "Apricot",
  "Avocado",
  "Banana",
  "Blackberry",
  "Blueberry",
  "Cherry",
  "Grape",
  "Lemon",
  "Mango",
  "Orange",
  "Peach",
  "Pear",
  "Pineapple",
  "Strawberry",
]

function Example() {
  return (
    <Autocomplete
      label="Favorite fruit"
      placeholder="e.g. Mango"
      items={fruits}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="autocomplete">
      <Example />
    </DemoFrame>
  )
}
