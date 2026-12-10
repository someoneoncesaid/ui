import { useState } from "react"
import {
  Field,
  Input,
  Popover,
  PopoverClose,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [open, setOpen] = useState(false)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Open"} popover
        </ThemeButton>
      </div>
      <Popover
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next)
          log(`${next ? "Opened" : "Closed"} (${details.reason})`)
        }}
        trigger="Set status"
        title="Set a status"
        description="Your team sees it next to your name."
        footer={
          <>
            <PopoverClose>Cancel</PopoverClose>
            <PopoverClose data-variant="solid">Save</PopoverClose>
          </>
        }
      >
        <Field>
          <Input label="Status" defaultValue="In a meeting" />
        </Field>
      </Popover>
    </div>
  )
}
