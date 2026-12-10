import { useState } from "react"
import {
  Checkbox,
  Dialog,
  DialogClose,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

const topics = [
  { label: "Product updates", checked: true },
  { label: "Security alerts", checked: true },
  { label: "Weekly digest", checked: false },
]

export default function Demo() {
  const log = useLog()
  const [open, setOpen] = useState(false)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setOpen(true)}
        >
          Open settings
        </ThemeButton>
      </div>
      <Dialog
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next)
          log(`${next ? "Opened" : "Closed"} (${details.reason})`)
        }}
        onOpenChangeComplete={(next) =>
          log(next ? "Finished opening" : "Finished closing")
        }
        title="Notification settings"
        description="Choose what we email you about."
        footer={
          <DialogClose data-variant="solid">Done</DialogClose>
        }
      >
        <div data-slot="stack">
          {topics.map((topic) => (
            <Checkbox
              key={topic.label}
              label={topic.label}
              defaultChecked={topic.checked}
            />
          ))}
        </div>
      </Dialog>
    </div>
  )
}
