"use client"

import { DemoFrame } from "./demo-frame"
import { SegmentedControl } from "oncesaid-ui"

function Example() {
  return (
    <div data-slot="stack">
      <SegmentedControl
        defaultValue="list"
        options={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
          { value: "board", label: "Board" },
        ]}
      />
      <SegmentedControl
        aria-label="Project section"
        defaultValue="overview"
        options={[
          { value: "overview", label: "Overview" },
          { value: "activity", label: "Activity" },
          { value: "deployments", label: "Deployments" },
          { value: "analytics", label: "Analytics" },
          { value: "settings", label: "Settings" },
        ]}
      />
    </div>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="segmented-control">
      <Example />
    </DemoFrame>
  )
}
