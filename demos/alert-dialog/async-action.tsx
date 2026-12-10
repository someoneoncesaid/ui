import { useRef } from "react"
import { AlertDialog, AlertDialogClose } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()
  const attempts = useRef(0)

  async function deleteProject() {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    if (attempts.current++ === 0) {
      throw new Error("Couldn't delete the project.")
    }
    log("Deleted the project")
  }

  return (
    <AlertDialog
      pendingAnnouncement="Deleting project"
      trigger="Delete project"
      title="Delete project?"
      description="This permanently deletes the project, its files and its deployment history for everyone on your team."
      footer={
        <>
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialogClose
            data-variant="solid"
            value="confirm"
            action={deleteProject}
            render={(props, state) => (
              <>
                {state.error instanceof Error ? (
                  <p data-slot="hint" role="alert">
                    {state.error.message}
                  </p>
                ) : null}
                <button {...props}>
                  {state.pending
                    ? "Deleting…"
                    : state.error
                      ? "Try again"
                      : "Delete"}
                </button>
              </>
            )}
          />
        </>
      }
    />
  )
}
