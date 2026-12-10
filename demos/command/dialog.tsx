import { useState } from "react"
import {
  Command,
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  type CommandData,
} from "@oncesaid/ui"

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
      { value: "billing", label: "Billing", shortcut: "mod+shift+b" },
      { value: "settings", label: "Settings", shortcut: "mod+s" },
    ],
  },
]

export default function Demo() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger data-variant="secondary">Search…</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Command palette</DialogTitle>
        <Command
          label="Search commands"
          placeholder="Type a command or search…"
          items={commands}
          onAction={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
