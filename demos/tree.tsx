"use client"

import { DemoFrame } from "./demo-frame"
import { Tree, type TreeItemData } from "oncesaid-ui"

const files: TreeItemData[] = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
      {
        value: "app/settings",
        label: "settings",
        children: [{ value: "app/settings/page.tsx", label: "page.tsx" }],
      },
    ],
  },
  {
    value: "components",
    label: "components",
    children: [
      { value: "components/button.tsx", label: "button.tsx" },
      { value: "components/card.tsx", label: "card.tsx" },
    ],
  },
  { value: "components.json", label: "components.json" },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" },
]

function Example() {
  return <Tree aria-label="Files" items={files} />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="tree">
      <Example />
    </DemoFrame>
  )
}
