import {
  Dialog,
  DialogClose,
  Field,
  Input,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Dialog
      trigger="Share"
      title="Share link"
      description="Anyone with this link will be able to view this."
      footer={
        <>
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
