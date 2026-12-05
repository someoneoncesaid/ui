"use client"

import { DemoFrame } from "./demo-frame"
import { Carousel } from "oncesaid-ui"

const slides = [1, 2, 3, 4, 5]

function Example() {
  return <Carousel label="Featured" items={slides} />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="carousel">
      <Example />
    </DemoFrame>
  )
}
