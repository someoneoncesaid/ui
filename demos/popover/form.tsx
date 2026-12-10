import { useState } from "react"
import {
  Field,
  Input,
  Popover,
  PopoverClose,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [open, setOpen] = useState(false)

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="Edit profile"
      title="Edit profile"
      description="Your name shows on your posts."
    >
      <form
        data-slot="stack"
        onSubmit={(event) => {
          event.preventDefault()
          log(`Saved ${new FormData(event.currentTarget).get("name")}`)
          setOpen(false)
        }}
      >
        <Field>
          <Input
            label="Name"
            name="name"
            required
            defaultValue="Hollis Grant"
          />
        </Field>
        <div data-slot="row">
          <PopoverClose>Cancel</PopoverClose>
          <button type="submit" data-variant="solid">
            Save
          </button>
        </div>
      </form>
    </Popover>
  )
}
