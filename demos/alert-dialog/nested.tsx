import { useState } from "react"
import { AlertDialog, AlertDialogClose } from "@oncesaid/ui"

export default function Demo() {
  const [open, setOpen] = useState(false)

  return (
    <AlertDialog
      open={open}
      onOpenChange={setOpen}
      trigger="Delete workspace"
      title="Delete this workspace?"
      description="All 12 projects and their deployments will be deleted for everyone on your team."
      footer={
        <>
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialog
            trigger="Delete"
            title="Are you absolutely sure?"
            description="There's no way to get the workspace back."
            onOpenChange={(nested, details) => {
              if (!nested && details.returnValue === "confirm") setOpen(false)
            }}
            footer={
              <>
                <AlertDialogClose>Go back</AlertDialogClose>
                <AlertDialogClose data-variant="solid" value="confirm">
                  Delete workspace
                </AlertDialogClose>
              </>
            }
          />
        </>
      }
    />
  )
}
