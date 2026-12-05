"use client"

import { DemoFrame } from "./demo-frame"
import { Command, type CommandData } from "oncesaid-ui"
import { useLog } from "./log"

const commands: CommandData = [
  {
    type: "group",
    label: "Suggestions",
    items: [
      { value: "calendar", label: "Calendar" },
      { value: "emoji", label: "Search Emoji" },
      { value: "calculator", label: "Calculator", disabled: true },
    ],
  },
  { type: "separator" },
  {
    type: "group",
    label: "Settings",
    items: [
      { value: "profile", label: "Profile", shortcut: "mod+p" },
      { value: "billing", label: "Billing", shortcut: "mod+b" },
      { value: "settings", label: "Settings", shortcut: "mod+s" },
    ],
  },
]

function Example() {
  const log = useLog()

  return (
    <Command
      label="Search commands"
      placeholder="Type a command or search…"
      items={commands}
      onAction={(value) => log(`Ran ${value}`)}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="command">
      <Example />
    </DemoFrame>
  )
}
