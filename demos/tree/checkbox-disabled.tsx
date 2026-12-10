import { Tree, type TreeItemData } from "@oncesaid/ui"

const items: TreeItemData[] = [
  {
    value: "frontend",
    label: "Frontend",
    children: [
      { value: "react", label: "React" },
      { value: "vue", label: "Vue", disabled: true },
      { value: "svelte", label: "Svelte", disabled: true },
    ],
  },
  {
    value: "legacy",
    label: "Legacy",
    disabled: true,
    children: [
      { value: "starter", label: "Starter" },
      { value: "archived", label: "Archived", disabled: true },
    ],
  },
]

export default function Demo() {
  return (
    <Tree
      aria-label="Stack"
      items={items}
      checkable
      mode="none"
      defaultChecked={["react", "svelte", "starter"]}
      defaultExpanded={["frontend", "legacy"]}
    />
  )
}
