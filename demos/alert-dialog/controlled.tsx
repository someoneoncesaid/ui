import { useState } from "react"
import {
  AlertDialog,
  AlertDialogClose,
  ThemeButton,
} from "@oncesaid/ui"

export default function Demo() {
  const [open, setOpen] = useState(false)

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setOpen(true)}
        >
          Review changes
        </ThemeButton>
      </div>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Discard unsaved changes?"
        description="Your edits will be lost if you leave without saving."
        footer={
          <>
            <AlertDialogClose>Keep editing</AlertDialogClose>
            <AlertDialogClose data-variant="solid" value="confirm">
              Discard
            </AlertDialogClose>
          </>
        }
      />
    </div>
  )
}
