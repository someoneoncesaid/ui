import { Tree, type TreeItemData } from "@oncesaid/ui"

const items: TreeItemData[] = [
  {
    value: "frontend",
    label: "Frontend",
    children: [
      { value: "react", label: "React" },
      { value: "vue", label: "Vue" },
      { value: "svelte", label: "Svelte" },
    ],
  },
  {
    value: "backend",
    label: "Backend",
    children: [
      { value: "node", label: "Node" },
      {
        value: "databases",
        label: "Databases",
        children: [
          { value: "postgres", label: "Postgres" },
          { value: "sqlite", label: "SQLite" },
        ],
      },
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
      defaultChecked={["react"]}
      defaultExpanded={["frontend", "backend"]}
    />
  )
}
