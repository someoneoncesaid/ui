import { withBase } from "@rspress/core/runtime"
import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import Frame from "@rspress-plugin/oncesaid-ui-demo-frame"
import {
  demoScopes,
  demoSourceFiles,
  previewOptions,
} from "@rspress-plugin/oncesaid-ui-demo-manifest"
import type { DemoSourceFile } from "../types.js"
import {
  EMBED_HEIGHT_MESSAGE,
  type EmbedHeightMessage,
  MOBILE_PREVIEW_MIN_HEIGHT,
  MOBILE_PREVIEW_WIDTH,
} from "./constants.js"
import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  ExternalLinkIcon,
  EyeIcon,
  MonitorIcon,
  QrCodeIcon,
  SmartphoneIcon,
} from "./icons.js"

// Shiki is only needed once a demo source tab is opened.
const DemoSourceCode = lazy(() => import("./DemoSourceCode.js"))

const EMPTY_SOURCE_FILES: DemoSourceFile[] = []

/** Resolves a relative import against the file that contains it. */
function resolveSourcePath(basePath: string, specifier: string) {
  const stack: string[] = []
  for (const part of `${basePath}${specifier}`.split("/")) {
    if (!part || part === ".") continue
    if (part === "..") stack.pop()
    else stack.push(part)
  }
  return stack.join("/")
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement("textarea")
    area.value = text
    area.setAttribute("readonly", "")
    area.style.position = "fixed"
    area.style.top = "-9999px"
    document.body.append(area)
    area.select()
    const copied = document.execCommand("copy")
    area.remove()
    return copied
  }
}

export type DemoFrameProps = {
  name: string
  children: ReactNode
  /** Standalone preview: no toolbar and no source panel. */
  standalone?: boolean
}

export function DemoFrame({
  name,
  children,
  standalone = false,
}: DemoFrameProps) {
  const key = name
  const sourceFiles = standalone
    ? EMPTY_SOURCE_FILES
    : demoSourceFiles[key] ?? EMPTY_SOURCE_FILES
  const previewHref =
    !standalone && previewOptions.route
      ? `${withBase(previewOptions.route)}?demo=${encodeURIComponent(key)}`
      : undefined
  const hasTabs = sourceFiles.length > 0
  const mobileSrc = previewHref ? `${previewHref}&embed=1` : undefined
  const id = useId()

  const [view, setView] = useState<"preview" | "code">("preview")
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop")
  const [mobileHeight, setMobileHeight] = useState(
    MOBILE_PREVIEW_MIN_HEIGHT
  )
  const [activeFilePath, setActiveFilePath] = useState("")
  const [sources, setSources] = useState<Record<string, string>>({})
  const [fileStates, setFileStates] = useState<
    Record<string, "loading" | "error">
  >({})
  const [copied, setCopied] = useState(false)
  const [copyState, setCopyState] = useState("")
  const [qrOpen, setQrOpen] = useState(false)
  const [qrText, setQrText] = useState("")
  const [qrDataUrl, setQrDataUrl] = useState("")
  const [qrFailed, setQrFailed] = useState(false)

  const previewTabRef = useRef<HTMLButtonElement>(null)
  const codeTabRef = useRef<HTMLButtonElement>(null)
  const codeBodyRef = useRef<HTMLDivElement>(null)
  const mobileFrameRef = useRef<HTMLIFrameElement>(null)
  const copyTimer = useRef<number | undefined>(undefined)
  const qrWrapRef = useRef<HTMLSpanElement>(null)
  const qrButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (viewport !== "mobile" || !mobileSrc) return

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      if (event.source !== mobileFrameRef.current?.contentWindow) return

      const data = event.data as EmbedHeightMessage | undefined
      if (data?.type !== EMBED_HEIGHT_MESSAGE) return
      if (typeof data.height !== "number" || !Number.isFinite(data.height)) {
        return
      }
      setMobileHeight(
        Math.min(
          2400,
          Math.max(MOBILE_PREVIEW_MIN_HEIGHT, Math.ceil(data.height))
        )
      )
    }

    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [viewport, mobileSrc])

  useEffect(() => {
    if (standalone || view !== "code" || sourceFiles.length === 0) return

    const target =
      sourceFiles.find((file) => file.path === activeFilePath) ?? sourceFiles[0]
    if (target.path !== activeFilePath) {
      setActiveFilePath(target.path)
      return
    }
    if (sources[target.path] !== undefined) return

    let cancelled = false
    setFileStates((current) => ({ ...current, [target.path]: "loading" }))
    target
      .load()
      .then((module) => {
        if (cancelled) return
        setSources((current) => ({
          ...current,
          [target.path]: module.default,
        }))
        setFileStates((current) => {
          const next = { ...current }
          delete next[target.path]
          return next
        })
      })
      .catch(() => {
        if (cancelled) return
        setFileStates((current) => ({
          ...current,
          [target.path]: "error",
        }))
      })

    return () => {
      cancelled = true
    }
    // `sources` is intentionally omitted: it only changes after a load, and
    // including it would cancel the in-flight request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standalone, view, sourceFiles, activeFilePath])

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  // The QR encodes the standalone embed preview, so a phone opens the same
  // demo in its mobile layout. `qrcode` is loaded on first open only.
  useEffect(() => {
    if (!qrOpen || !qrText || qrDataUrl || qrFailed) return
    let cancelled = false
    import("qrcode")
      .then((module) =>
        module.default.toDataURL(qrText, {
          width: 288,
          margin: 2,
          errorCorrectionLevel: "M",
          color: { dark: "#000000", light: "#ffffff" },
        }),
      )
      .then((url) => {
        if (!cancelled) setQrDataUrl(url)
      })
      .catch(() => {
        if (!cancelled) setQrFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [qrOpen, qrText, qrDataUrl, qrFailed])

  useEffect(() => {
    if (!qrOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!qrWrapRef.current?.contains(event.target as Node)) setQrOpen(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return
      setQrOpen(false)
      qrButtonRef.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [qrOpen])

  const toggleQr = () => {
    if (!previewHref) return
    if (!qrText) {
      setQrText(new URL(mobileSrc ?? previewHref, window.location.origin).href)
      setQrFailed(false)
    }
    setQrOpen((open) => !open)
  }

  const activeFile =
    sourceFiles.find((file) => file.path === activeFilePath) ?? sourceFiles[0]
  const activeFileIndex = activeFile
    ? sourceFiles.findIndex((file) => file.path === activeFile.path)
    : -1
  const source = activeFile ? sources[activeFile.path] ?? "" : ""
  const activeFileState = activeFile
    ? fileStates[activeFile.path] ?? "idle"
    : "idle"
  const lines = useMemo(() => source.split("\n"), [source])

  useEffect(() => {
    if (codeBodyRef.current) codeBodyRef.current.scrollTop = 0
  }, [activeFilePath])

  const openFile = (path: string) => {
    const index = sourceFiles.findIndex((file) => file.path === path)
    setActiveFilePath(path)
    requestAnimationFrame(() => {
      if (index >= 0) {
        document.getElementById(`${id}-file-${index}`)?.focus()
      }
    })
  }

  const resolveImport = (specifier: string) => {
    if (!activeFile) return undefined
    const directory = activeFile.path.slice(
      0,
      activeFile.path.lastIndexOf("/") + 1
    )
    const target = resolveSourcePath(directory, specifier)
    return (
      sourceFiles.find((file) => file.path === target)?.path ??
      sourceFiles.find((file) =>
        [".tsx", ".ts", ".jsx", ".js", ".mjs"].some(
          (extension) => file.path === `${target}${extension}`
        )
      )?.path
    )
  }

  const onFileKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return
    }
    event.preventDefault()
    const count = sourceFiles.length
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : event.key === "ArrowLeft"
            ? (index - 1 + count) % count
            : (index + 1) % count
    const next = sourceFiles[nextIndex]
    if (next) openFile(next.path)
  }

  const activateTab = (nextView: "preview" | "code") => {
    setView(nextView)
    requestAnimationFrame(() => {
      const target = nextView === "preview" ? previewTabRef : codeTabRef
      target.current?.focus()
    })
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return
    }
    event.preventDefault()
    activateTab(
      event.key === "ArrowLeft" || event.key === "Home" ? "preview" : "code"
    )
  }

  const copySource = () => {
    void writeClipboard(source).then((ok) => {
      if (!ok) return
      setCopied(true)
      setCopyState("已复制")
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => {
        setCopied(false)
        setCopyState("")
      }, 1600)
    })
  }

  const desktopPreview = (
    <div data-example={(demoScopes[name] ?? name) + "/basic"}>
      {children}
    </div>
  )
  const showsMobile =
    viewport === "mobile" && view === "preview" && Boolean(mobileSrc)
  const preview = showsMobile ? (
    <div className="demo-frame__mobile">
      <iframe
        ref={mobileFrameRef}
        className="demo-frame__mobile-frame"
        title={`${name} 移动端预览`}
        src={mobileSrc}
        style={{ height: mobileHeight }}
      />
      <span className="demo-frame__mobile-label">
        {MOBILE_PREVIEW_WIDTH}px
      </span>
    </div>
  ) : (
    desktopPreview
  )

  const content = (
    <>
      {!standalone && (hasTabs || previewHref) && (
        <div className="demo-frame__bar">
          {hasTabs ? (
            <div
              className="demo-frame__tabs"
              role="tablist"
              aria-label="组件预览视图"
            >
              <button
                ref={previewTabRef}
                type="button"
                role="tab"
                className="demo-frame__tab"
                data-slot="demo-frame-tab"
                id={`${id}-tab-preview`}
                aria-controls={`${id}-preview`}
                aria-selected={view === "preview"}
                tabIndex={view === "preview" ? 0 : -1}
                onClick={() => setView("preview")}
                onKeyDown={onTabKeyDown}
              >
                <EyeIcon />
                预览
              </button>
              <button
                ref={codeTabRef}
                type="button"
                role="tab"
                className="demo-frame__tab"
                data-slot="demo-frame-tab"
                id={`${id}-tab-code`}
                aria-controls={`${id}-code`}
                aria-selected={view === "code"}
                tabIndex={view === "code" ? 0 : -1}
                onClick={() => setView("code")}
                onKeyDown={onTabKeyDown}
              >
                <CodeIcon />
                源码
              </button>
            </div>
          ) : (
            <span />
          )}

          <div className="demo-frame__toolbar-end">
            {view === "preview" && mobileSrc && (
              <div
                className="demo-frame__viewports"
                role="group"
                aria-label="预览宽度"
              >
                <button
                  type="button"
                  className="demo-frame__viewport"
                  data-slot="demo-frame-viewport"
                  aria-label="桌面预览"
                  aria-pressed={viewport === "desktop"}
                  title="桌面预览"
                  onClick={() => setViewport("desktop")}
                >
                  <MonitorIcon />
                </button>
                <button
                  type="button"
                  className="demo-frame__viewport"
                  data-slot="demo-frame-viewport"
                  aria-label="移动端预览"
                  aria-pressed={viewport === "mobile"}
                  title="移动端预览"
                  onClick={() => setViewport("mobile")}
                >
                  <SmartphoneIcon />
                </button>
              </div>
            )}

            {previewHref && (
              <span className="demo-frame__qr" ref={qrWrapRef}>
                <button
                  ref={qrButtonRef}
                  type="button"
                  className="demo-frame__qr-button"
                  data-slot="demo-frame-qr"
                  aria-label="扫码在手机上预览"
                  aria-haspopup="dialog"
                  aria-expanded={qrOpen}
                  title="扫码在手机上预览"
                  onClick={toggleQr}
                >
                  <QrCodeIcon />
                </button>
                {qrOpen && (
                  <div
                    className="demo-frame__qr-panel"
                    role="dialog"
                    aria-label="手机扫码预览"
                  >
                    {qrDataUrl ? (
                      <img
                        className="demo-frame__qr-image"
                        src={qrDataUrl}
                        alt="扫码在手机上打开预览"
                        width={144}
                        height={144}
                      />
                    ) : (
                      <span className="demo-frame__qr-status" role="status">
                        {qrFailed ? "二维码生成失败" : "正在生成二维码…"}
                      </span>
                    )}
                    <p className="demo-frame__qr-label">扫码在手机上预览</p>
                    <span className="demo-frame__qr-url" title={qrText}>
                      {qrText}
                    </span>
                  </div>
                )}
              </span>
            )}

            {previewHref && (
              <a
                className="demo-frame__action"
                data-slot="demo-frame-action"
                href={previewHref}
                target="_blank"
                rel="noreferrer"
                title="在新窗口打开预览"
              >
                <ExternalLinkIcon />
                新窗口
              </a>
            )}
          </div>
        </div>
      )}

      {hasTabs ? (
        <div
          id={`${id}-preview`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-preview`}
          hidden={view !== "preview"}
        >
          {preview}
        </div>
      ) : (
        preview
      )}

      {hasTabs && (
        <div
          id={`${id}-code`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-code`}
          hidden={view !== "code"}
          className="demo-frame__code"
        >
          {(sourceFiles.length > 1 || source) && (
            <div className="demo-frame__code-head">
              {sourceFiles.length > 1 ? (
                <div
                  className="demo-frame__code-files"
                  role="tablist"
                  aria-label="源码文件"
                >
                  {sourceFiles.map((file, index) => (
                    <button
                      key={file.path}
                      id={`${id}-file-${index}`}
                      type="button"
                      role="tab"
                      className="demo-frame__file"
                      data-slot="demo-frame-file"
                      aria-selected={file.path === activeFile?.path}
                      aria-controls={`${id}-code-body`}
                      tabIndex={file.path === activeFile?.path ? 0 : -1}
                      title={file.path}
                      onClick={() => openFile(file.path)}
                      onKeyDown={(event) => onFileKeyDown(event, index)}
                    >
                      {file.path}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="demo-frame__code-path">
                  {activeFile?.path}
                </span>
              )}
              <span className="demo-frame__code-count">
                {source ? `${lines.length} 行` : ""}
              </span>
              <button
                type="button"
                className="demo-frame__copy"
                data-slot="demo-frame-copy"
                onClick={copySource}
                disabled={!source}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copyState || "复制"}
              </button>
            </div>
          )}
          <div
            ref={codeBodyRef}
            id={`${id}-code-body`}
            className="demo-frame__code-body"
            role={sourceFiles.length > 1 ? "tabpanel" : undefined}
            aria-labelledby={
              sourceFiles.length > 1 && activeFileIndex >= 0
                ? `${id}-file-${activeFileIndex}`
                : undefined
            }
          >
            {source ? (
              <Suspense
                fallback={
                  <pre className="demo-frame__code-fallback">{source}</pre>
                }
              >
                <DemoSourceCode
                  code={source}
                  resolveImport={resolveImport}
                  onOpenFile={openFile}
                />
              </Suspense>
            ) : (
              <div className="demo-frame__code-status" aria-live="polite">
                {activeFileState === "error"
                  ? "源码加载失败，请直接在 demos/ 目录查看。"
                  : "正在加载源码…"}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )

  return <Frame name={name}>{content}</Frame>
}
