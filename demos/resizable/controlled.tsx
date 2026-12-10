import { useState } from "react"
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

const format = (layout: number[]) => layout.map(Math.round).join(" / ")

export default function Demo() {
  const log = useLog()
  const [layout, setLayout] = useState([30, 70])

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setLayout([50, 50])}
        >
          Split evenly
        </ThemeButton>
        <ThemeButton
          size="sm"
          variant="secondary"
          onClick={() => setLayout([30, 70])}
        >
          Reset
        </ThemeButton>
      </div>
      <Resizable
        layout={layout}
        onLayoutChange={(next, details) => {
          if (format(next) !== format(layout)) {
            log(`${format(next)} (${details.reason})`)
          }
          setLayout(next)
        }}
      >
        <ResizablePanel minSize={20}>
          <h3>Files</h3>
          <ul>
            <li>page.tsx</li>
            <li>layout.tsx</li>
            <li>globals.css</li>
          </ul>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" />
        <ResizablePanel minSize={20}>
          <h3>page.tsx</h3>
          <span data-slot="hint">Saved just now</span>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
