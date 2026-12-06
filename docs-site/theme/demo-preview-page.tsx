import { withBase } from "@rspress/core/runtime"
import { useEffect, useState, type ComponentType } from "react"
import { DemoFrame } from "../../demos/demo-frame"
import { DemoFrameToolsContext } from "../../demos/demo-frame-context"
import {
  demoComponents,
  demoDocs,
  demoLabels,
} from "./demo-manifest.generated"
import "./demo-preview-page.css"

type LoadState = "idle" | "loading" | "ready" | "missing"

export default function DemoPreviewPage() {
  const [demoKey, setDemoKey] = useState("")
  const [Demo, setDemo] = useState<ComponentType | null>(null)
  const [state, setState] = useState<LoadState>("idle")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const key = params.get("demo") ?? ""
    const loader = demoComponents[key]

    setDemoKey(key)
    if (!loader) {
      setState("missing")
      return
    }

    let active = true
    setState("loading")
    loader()
      .then((module) => {
        if (!active) return
        setDemo(() => module.default)
        setState("ready")
      })
      .catch(() => {
        if (active) setState("missing")
      })
    return () => {
      active = false
    }
  }, [])

  const label = demoLabels[demoKey] || demoKey || "组件预览"
  const docsHref = withBase(demoDocs[demoKey] ?? "/components/")

  useEffect(() => {
    if (!demoKey) return
    document.title = `${label} · 组件预览`
  }, [demoKey, label])

  return (
    <div className="demo-preview-page">
      <header className="demo-preview-page__bar">
        <a className="demo-preview-page__brand" href={withBase("/")}>
          Oncesaid UI
        </a>
        <span className="demo-preview-page__divider" aria-hidden="true" />
        <span className="demo-preview-page__label">{label}</span>
        <span className="demo-preview-page__chip">独立预览</span>
        <span className="demo-preview-page__spacer" />
        <a
          className="demo-preview-page__link"
          href={docsHref}
        >
          组件文档
        </a>
      </header>

      <main className="demo-preview-page__stage">
        {state === "missing" ? (
          <div className="demo-preview-page__empty">
            <strong>未找到这个组件预览</strong>
            <p>请从组件文档的预览卡片重新打开，或直接访问组件文档。</p>
            <a href={withBase("/components/")}>浏览组件</a>
          </div>
        ) : Demo ? (
          <div className="demo-preview-page__demo">
            <DemoFrameToolsContext.Provider value={null}>
              <DemoFrame name={demoKey}>
                <Demo />
              </DemoFrame>
            </DemoFrameToolsContext.Provider>
          </div>
        ) : (
          <p className="demo-preview-page__loading" aria-live="polite">
            正在加载预览…
          </p>
        )}
      </main>
    </div>
  )
}
