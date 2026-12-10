import { useState } from "react"
import { Switch, Tree, type TreeItemData } from "@oncesaid/ui"

const items: TreeItemData[] = [
  {
    value: "plans",
    label: "Plans",
    children: [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
      { value: "enterprise", label: "Enterprise", disabled: true },
    ],
  },
  {
    value: "legacy",
    label: "Legacy plans",
    disabled: true,
    children: [{ value: "starter", label: "Starter" }],
  },
  { value: "custom", label: "Custom" },
]

export default function Demo() {
  const [focusable, setFocusable] = useState(true)

  return (
    <div data-slot="stack">
      <Switch
        label="Focusable when disabled"
        checked={focusable}
        onCheckedChange={setFocusable}
      />
      <Tree
        aria-label="Plans"
        items={items}
        defaultExpanded={["plans"]}
        focusableWhenDisabled={focusable}
      />
    </div>
  )
}
