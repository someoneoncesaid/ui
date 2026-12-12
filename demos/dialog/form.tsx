import { useState } from "react"
import {
  Dialog,
  Field,
  FieldLabel,
  Input,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const [title, setTitle] = useState("Shipping updates for spring")

  return (
    <Dialog
      trigger="New article"
      title="New article"
      description={title.trim()
        ? "Save it as a draft or publish it now."
        : "Enter a title before saving or publishing."}
      onOpenChange={(open, details) => {
        if (!open) {
          log(
            details.returnValue
              ? `Saved as ${details.returnValue}`
              : `Closed (${details.reason})`
          )
        }
      }}
    >
      <form data-slot="stack" method="dialog">
        <Field>
          <FieldLabel>Title</FieldLabel>
          <Input required value={title} onValueChange={setTitle} />
        </Field>
        <div data-slot="row">
          <button type="submit" value="draft">
            Save draft
          </button>
          <button data-variant="solid" type="submit" value="published">
            Publish
          </button>
        </div>
      </form>
    </Dialog>
  )
}
