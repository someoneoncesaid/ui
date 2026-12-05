"use client"

import { DemoFrame } from "./demo-frame"
import { Tooltip } from "oncesaid-ui"
import { BookmarkIcon } from "lucide-react"

function Example() {
  return (
    <Tooltip
      delay={250}
      label="Add to library"
      trigger={<BookmarkIcon aria-hidden="true" />}
      content="Add to library"
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="tooltip">
      <Example />
    </DemoFrame>
  )
}
