import { useState } from "react"
import {
  Button,
  Dialog,
  DialogClose,
  Field,
  Input,
} from "@oncesaid/ui"

export default function Demo() {
  const [restricted, setRestricted] = useState(false)
  return (
    <Dialog
      trigger="Share"
      title={restricted ? "Share privately" : "Share link"}
      description={
        restricted
          ? "Only invited people can view this link."
          : "Anyone with this link will be able to view this."
      }
      footer={
        <>
          <Button variant="ghost" onClick={() => setRestricted((value) => !value)}>
            {restricted ? "Allow anyone" : "Restrict access"}
          </Button>
          <DialogClose>Cancel</DialogClose>
          <DialogClose data-variant="solid">Done</DialogClose>
        </>
      }
    >
      <Field>
        <Input
          label="Link"
          defaultValue="https://example.com/project"
          readOnly
        />
      </Field>
    </Dialog>
  )
}
