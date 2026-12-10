import { Tree, type TreeItemData } from "@oncesaid/ui"
import { useLog } from "../log"

const items: TreeItemData[] = [
  {
    value: "inbox",
    label: "Inbox",
    children: [
      { value: "updates", label: "Updates" },
      { value: "forums", label: "Forums" },
      { value: "promotions", label: "Promotions" },
    ],
  },
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "website", label: "Website" },
      { value: "mobile", label: "Mobile app" },
    ],
  },
  { value: "archive", label: "Archive" },
  { value: "trash", label: "Trash" },
]

export default function Demo() {
  const log = useLog()

  return (
    <Tree
      aria-label="Folders"
      items={items}
      mode="multiple"
      defaultValue={["updates", "website"]}
      expandOnPress={false}
      defaultExpanded={["inbox", "projects"]}
      onValueChange={(value) => {
        const selected = Array.isArray(value) ? value : value ? [value] : []
        log(`${selected.length} selected: ${selected.join(", ")}`)
      }}
    />
  )
}
