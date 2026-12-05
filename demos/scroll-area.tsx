"use client"

import { DemoFrame } from "./demo-frame"
import { ScrollArea } from "oncesaid-ui"

const tags = Array.from(
  { length: 50 },
  (_, index) => `v1.2.0-beta.${50 - index}`
)

function Example() {
  return (
    <ScrollArea viewportLabel="Tags">
      <h3>Tags</h3>
      <ul>
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </ScrollArea>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="scroll-area">
      <Example />
    </DemoFrame>
  )
}
