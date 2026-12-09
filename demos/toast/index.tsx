import * as React from "react"
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster
} from "@oncesaid/ui"
import { useLog } from "../log"
import {
  Check,
  Info,
  TriangleAlert,
  CircleX,
  LoaderCircle,
  X
} from "lucide-react"

const icons = {
  default: Info,
  success: Check,
  error: CircleX,
  info: Info,
  warning: TriangleAlert,
  loading: LoaderCircle
}

export default function Demo() {
  const log = useLog()
  const [toast] = React.useState(() => createToaster())
  React.useEffect(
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
            toast("Event created", {
              description: "Friday, June 12 at 10:00 AM",
              type: "success",
              action: { label: "Undo", onAction: () => log("Event removed") }
            })
          }
        >
          Create Event
        </button>
        <button
          onClick={() =>
            toast("Could not save", {
              type: "error",
              description: "Please check your connection and try again."
            })
          }
        >
          Show error
        </button>
        <button
          onClick={() =>
            toast("Uploading files", {
              id: "upload",
              type: "loading",
              description: "Keep this window open."
            })
          }
        >
          Start upload
        </button>
        <button
          onClick={() =>
            toast("Upload complete", {
              id: "upload",
              type: "success",
              description:
                "Your files are ready to share. Anyone with the link can open the uploaded files."
            })
          }
        >
          Finish upload
        </button>
      </div>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            {(state) => {
              const Icon = icons[state.type]
              return (
                <>
                  <span data-slot="toast-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <div data-slot="stack">
                    <ToastTitle />
                    <ToastDescription />
                  </div>
                  <ToastAction />
                  <ToastClose aria-label="Dismiss notification">
                    <X />
                  </ToastClose>
                </>
              )
            }}
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}
