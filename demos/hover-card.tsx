"use client"

import { DemoFrame } from "./demo-frame"
import { HoverCard } from "oncesaid-ui"

function Example() {
  return (
    <HoverCard
      trigger="@hollis"
      href="https://example.com/people/hollis"
      content={
        <div data-slot="row">
          <span data-slot="initials" aria-hidden="true">
            HG
          </span>
          <div data-slot="stack">
            <p>Hollis Grant</p>
            <p>
              Design engineer on the payments team. Writes about forms and
              motion.
            </p>
            <p data-slot="hint">Joined March 2021</p>
          </div>
        </div>
      }
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="hover-card">
      <Example />
    </DemoFrame>
  )
}
