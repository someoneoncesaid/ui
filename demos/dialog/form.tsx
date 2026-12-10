import {
  Dialog,
  Field,
  FieldLabel,
  Input,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <Dialog
      trigger="New article"
      title="New article"
      description="Save it as a draft or publish it now."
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
          <Input required defaultValue="Shipping updates for spring" />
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
