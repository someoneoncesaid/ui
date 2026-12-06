import { withBase } from "@rspress/core/runtime"
import { useEffect, useRef, useState, type ComponentType } from "react"
import {
  demoComponents,
  demoDocs,
  demoLabels,
  previewOptions,
} from "@rspress-plugin/oncesaid-ui-demo-manifest"
import {
  EMBED_HEIGHT_MESSAGE,
  type EmbedHeightMessage,
} from "./constants.js"
import { DemoFrame } from "./DemoFrame.js"

type LoadState = "idle" | "loading" | "ready" | "missing"

export default function PreviewPage() {
  const [demoKey, setDemoKey] = useState("")
  const [Demo, setDemo] = useState<ComponentType | null>(null)
  const [state, setState] = useState<LoadState>("idle")
  const [embed, setEmbed] = useState(false)
  const embedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const key = params.get("demo") ?? ""
    const loader = demoComponents[key]

    setEmbed(params.get("embed") === "1")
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

  useEffect(() => {
    if (!embed) return

    const root = document.documentElement
    root.dataset.demoEmbed = "true"

    const target = embedRef.current
    const sendHeight = () => {
      if (!target || window.parent === window) return
      const height = Math.ceil(
        Math.max(
          target.getBoundingClientRect().height,
          document.documentElement.scrollHeight,
          document.body.scrollHeight
        ) + 2
      )
      const message: EmbedHeightMessage = {
        type: EMBED_HEIGHT_MESSAGE,
        height,
      }
      window.parent.postMessage(message, window.location.origin)
    }

    sendHeight()
    const observer = new ResizeObserver(sendHeight)
    if (target) observer.observe(target)
    window.addEventListener("resize", sendHeight)
    window.addEventListener("load", sendHeight)
    const timers = [
      window.setTimeout(sendHeight, 120),
      window.setTimeout(sendHeight, 600),
    ]

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", sendHeight)
      window.removeEventListener("load", sendHeight)
      for (const timer of timers) window.clearTimeout(timer)
      delete root.dataset.demoEmbed
    }
  }, [embed, state, demoKey])

  const label = demoLabels[demoKey] || demoKey || "组件预览"
  const docsHref = withBase(
    demoDocs[demoKey] ?? previewOptions.docsFallback
  )

  useEffect(() => {
    if (!demoKey) return
    document.title = `${label} · 组件预览`
  }, [demoKey, label])

  return (
    <div
      ref={embedRef}
      className={embed ? "demo-preview-embed" : "demo-preview-page"}
    >
      {!embed && (
        <header className="demo-preview-page__bar">
          <a
            className="demo-preview-page__brand"
            href={withBase(previewOptions.brandHref)}
          >
            {previewOptions.brand}
          </a>
          <span className="demo-preview-page__divider" aria-hidden="true" />
          <span className="demo-preview-page__label">{label}</span>
          <span className="demo-preview-page__chip">独立预览</span>
          <span className="demo-preview-page__spacer" />
          <a className="demo-preview-page__link" href={docsHref}>
            组件文档
          </a>
        </header>
      )}

      <main
        className={
          embed
            ? "demo-preview-embed__stage"
            : "demo-preview-page__stage"
        }
      >
        {state === "missing" ? (
          <div className="demo-preview-page__empty">
            <strong>未找到这个组件预览</strong>
            <p>请从组件文档的预览卡片重新打开，或直接访问组件文档。</p>
            <a href={withBase(previewOptions.docsFallback)}>浏览组件</a>
          </div>
        ) : Demo ? (
          <div className="demo-preview-page__demo">
            <DemoFrame name={demoKey} standalone>
              <Demo />
            </DemoFrame>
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
