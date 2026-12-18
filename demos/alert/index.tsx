import { useState } from "react"
import { Alert, Button } from "@oncesaid/ui"

export default function Demo() {
  const [open, setOpen] = useState(true)
  const [seen, setSeen] = useState(false)

  return (
    <div data-slot="stack">
      <section>
        <h3>语气</h3>
        <div data-slot="stack">
          <Alert tone="info" title="A new version is available">
            Reload the page to pick up the latest changes.
          </Alert>
          <Alert tone="success" title="Draft synced to the host">
            Everything is saved and ready to publish.
          </Alert>
          <Alert tone="warning" title="Another window updated this document">
            Your draft is still here. Copy it before loading the latest version.
          </Alert>
          <Alert tone="danger" title="The code editor could not load">
            Check your connection and try again.
          </Alert>
        </div>
      </section>
      <section>
        <h3>操作与关闭</h3>
        <div data-slot="stack">
          <Alert
            tone="warning"
            title="Another window or agent updated this content"
            actions={
              <Button size="sm" variant="secondary">
                Load latest
              </Button>
            }
          />
          <Alert
            tone="info"
            title="This notice can be dismissed"
            open={open}
            onDismiss={() => setOpen(false)}
            dismissLabel="Dismiss notice"
          >
            Hiding it collapses the height and fades out.
          </Alert>
          <div data-slot="row">
            <Button
              size="sm"
              variant="secondary"
              disabled={open}
              onClick={() => setOpen(true)}
            >
              Show dismissed notice
            </Button>
            <span data-slot="hint">{seen ? "Seen" : "Hidden height collapses"}</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSeen((value) => !value)}
            >
              Toggle hint
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
