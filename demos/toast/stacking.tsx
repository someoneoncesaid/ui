import { useEffect, useRef, useState } from "react"
import {
  Checkbox,
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
} from "@oncesaid/ui"

const notifications = [
  { title: "Event created", description: "Friday, June 12 at 10:00 AM" },
  { title: "Message sent" },
  {
    title: "Hollis Grant joined",
    description: "They can now edit the Launch plan and see its comments.",
  },
  { title: "Changes saved" },
  { title: "Invoice sent", description: "Inès Moreau · $240.00" },
  { title: "Photos uploaded", description: "12 photos added to Summer trip" },
]

export default function Demo() {
  const [toast] = useState(() => createToaster())
  const [expanded, setExpanded] = useState(false)
  const count = useRef(0)

  useEffect(
    () => () => {
      toast.dismiss()
    },
    [toast]
  )

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <Checkbox
          label="Always expanded"
          checked={expanded}
          onCheckedChange={(next) => setExpanded(next === true)}
        />
      </div>
      <div data-slot="row">
        <button
          onClick={() =>
            toast(notifications[count.current++ % notifications.length])
          }
        >
          Add toast
        </button>
      </div>
      <ToastRegion toaster={toast} maxVisible={4} expanded={expanded}>
        {() => (
          <Toast>
            <div data-slot="stack">
              <ToastTitle />
              <ToastDescription />
            </div>
          </Toast>
        )}
      </ToastRegion>
    </div>
  )
}
