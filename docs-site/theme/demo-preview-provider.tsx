import { withBase } from "@rspress/core/runtime"
import { lazy, Suspense, type ReactNode } from "react"
import {
  DemoFrameToolsContext,
  type DemoFrameTools,
} from "../../demos/demo-frame-context"
import { demoSourceFiles } from "./demo-manifest.generated"

// Shiki is only needed once a demo source tab is opened.
const DemoSourceCode = lazy(() => import("./demo-source-code"))

const tools: DemoFrameTools = {
  sourceFiles: demoSourceFiles,
  previewHref: (key) =>
    `${withBase("/preview")}?demo=${encodeURIComponent(key)}`,
  renderCode: (code, options) => (
    <Suspense
      fallback={<pre className="demo-frame__code-fallback">{code}</pre>}
    >
      <DemoSourceCode code={code} {...options} />
    </Suspense>
  ),
}

export function DemoPreviewProvider({ children }: { children: ReactNode }) {
  return (
    <DemoFrameToolsContext.Provider value={tools}>
      {children}
    </DemoFrameToolsContext.Provider>
  )
}
