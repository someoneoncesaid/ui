"use client"

import { DemoFrame } from "./demo-frame"
import { TriggerMenu } from "oncesaid-ui"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

function Example() {
  return (
    <TriggerMenu
      label="Message"
      placeholder="Type @ to mention someone…"
      triggers={[{ char: "@", type: "mention", items: people }]}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="trigger-menu">
      <Example />
    </DemoFrame>
  )
}
