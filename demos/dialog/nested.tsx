import {
  Dialog,
  DialogClose,
  Field,
  FieldLabel,
  Input,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Dialog
      trigger="Account"
      title="Account"
      description="Manage how you sign in."
      footer={<DialogClose data-variant="solid">Done</DialogClose>}
    >
      <div data-slot="card">
        <div data-slot="stack">
          <span>Password</span>
          <span data-slot="hint">Last changed 3 months ago</span>
        </div>
        <Dialog
          trigger="Change password"
          title="Change password"
          description="Use at least 12 characters."
          footer={
            <>
              <DialogClose>Cancel</DialogClose>
              <DialogClose data-variant="solid">Update</DialogClose>
            </>
          }
        >
          <Field>
            <FieldLabel>New password</FieldLabel>
            <Input type="password" />
          </Field>
        </Dialog>
      </div>
    </Dialog>
  )
}
