import { useState } from "react"
import {
  Command,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type CommandData,
} from "@oncesaid/ui"
import { useLog } from "../log"

const commands: CommandData = [
  {
    type: "group",
    label: "Actions",
    items: [
      { value: "duplicate", label: "Duplicate" },
      { value: "rename", label: "Rename" },
      { value: "archive", label: "Archive" },
    ],
  },
  { type: "separator" },
  {
    type: "group",
    label: "Danger zone",
    items: [{ value: "delete", label: "Delete project" }],
  },
]

export default function Demo() {
  const log = useLog()
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger data-variant="secondary">Actions</PopoverTrigger>
      <PopoverContent>
        <Command
          label="Search actions"
          placeholder="Search actions…"
          items={commands}
          onAction={(value) => {
            log(`Ran ${value}`)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
