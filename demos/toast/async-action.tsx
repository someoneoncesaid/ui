import { useEffect, useState } from "react"
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
} from "@oncesaid/ui"
import { useLog } from "../log"

function restore() {
  return new Promise((resolve) => setTimeout(resolve, 1500))
}

export default function Demo() {
  const log = useLog()
  const [toast] = useState(() => createToaster({ duration: 6000 }))

  useEffect(
    () => () => {
      toast.dismiss()
    },
    [toast]
  )

  return (
    <>
      <div data-slot="row">
        <button
          onClick={() =>
            toast("File deleted", {
              description: "Q3 report.pdf",
              action: {
                label: "Undo",
                onAction: async () => {
                  await restore()
                  log("Q3 report.pdf restored")
                },
              },
            })
          }
        >
          Delete file
        </button>
      </div>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            <div data-slot="stack">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction data-variant="solid">
              {(state) =>
                state.pending ? "Restoring…" : state.error ? "Retry" : "Undo"
              }
            </ToastAction>
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}
