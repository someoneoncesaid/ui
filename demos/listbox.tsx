"use client"

import { DemoFrame } from "./demo-frame"
import { Listbox } from "oncesaid-ui"

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reactions", label: "Reactions" },
  { value: "sign-ins", label: "New sign-ins" },
  { value: "billing", label: "Billing" },
]

function Example() {
  return (
    <Listbox
      label="Email me about"
      description="Hold Shift to select a range, or Ctrl or ⌘ to add one."
      multiple
      activation="automatic"
      defaultValue={["mentions"]}
      options={topics}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="listbox">
      <Example />
    </DemoFrame>
  )
}
