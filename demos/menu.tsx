"use client"

import { DemoFrame } from "./demo-frame"
import { Menu, type MenuData } from "oncesaid-ui"
import { useLog } from "./log"

const projectMenu: MenuData = [
  {
    type: "group",
    label: "Project",
    items: [
      { value: "overview", label: "Overview" },
      { value: "members", label: "Members" },
      { value: "settings", label: "Settings" },
    ],
  },
  { type: "separator" },
  {
    type: "group",
    label: "Help",
    items: [
      { value: "docs", label: "Documentation" },
      { value: "feedback", label: "Send feedback" },
    ],
  },
]

function Example() {
  const log = useLog()

  return (
    <Menu
      trigger="Open Menu"
      items={projectMenu}
      onAction={(value) => log(`Chose ${value}`)}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="menu">
      <Example />
    </DemoFrame>
  )
}
