import { AlertDialog, AlertDialogClose } from "@oncesaid/ui"

export default function Demo() {
  return (
    <AlertDialog
      trigger="Delete Project"
      title="Delete this project?"
      description="This permanently deletes the project, its files and its deployment history for everyone on your team."
      footer={
        <>
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialogClose data-variant="solid" value="confirm">
            Delete
          </AlertDialogClose>
        </>
      }
    />
  )
}
