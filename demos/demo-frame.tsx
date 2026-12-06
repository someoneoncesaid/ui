import {
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { ThemeCard, type ThemeAppearance } from "oncesaid-ui"
import { Check, Code2, Copy, ExternalLink, Eye } from "lucide-react"
import {
  DemoFrameToolsContext,
  type DemoSourceFile,
} from "./demo-frame-context"
import "./styles"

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

function readAppearance(): ThemeAppearance {
  const root = document.documentElement
  const explicit =
    root.dataset.theme ||
    root.dataset.prefersColor ||
    (root.classList.contains("dark")
      ? "dark"
      : root.classList.contains("light")
        ? "light"
        : "")
  if (explicit === "dark" || explicit === "light") return explicit
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/** Follows the docs color mode, whether it comes from dumi or Rspress. */
function useDocsAppearance() {
  const [appearance, setAppearance] = useState<ThemeAppearance | undefined>(
    undefined
  )

  useEffect(() => {
    const root = document.documentElement
    const update = () => setAppearance(readAppearance())
    update()
    const observer = new MutationObserver(update)
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-prefers-color"],
    })
    const media = matchMedia("(prefers-color-scheme: dark)")
    media.addEventListener("change", update)
    return () => {
      observer.disconnect()
      media.removeEventListener("change", update)
    }
  }, [])

  return appearance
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
}

export function DemoFrame({ name, children }: DemoFrameProps) {
  const appearance = useDocsAppearance()
  const tools = useContext(DemoFrameToolsContext)
  const key = name
  const sourceFiles = tools?.sourceFiles[key] ?? EMPTY_SOURCE_FILES
  const previewHref = tools?.previewHref(key)
  const hasTabs = sourceFiles.length > 0
  const id = useId()

  const [view, setView] = useState<"preview" | "code">("preview")
  const [activeFilePath, setActiveFilePath] = useState("")
  const [sources, setSources] = useState<Record<string, string>>({})
  const [fileStates, setFileStates] = useState<
    Record<string, "loading" | "error">
  >({})
  const [copied, setCopied] = useState(false)
  const [copyState, setCopyState] = useState("")

  const previewTabRef = useRef<HTMLButtonElement>(null)
  const codeTabRef = useRef<HTMLButtonElement>(null)
  const codeBodyRef = useRef<HTMLDivElement>(null)
  const copyTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (view !== "code" || sourceFiles.length === 0) return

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
  }, [view, sourceFiles, activeFilePath])

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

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

  const preview = <div data-example={name + "/basic"}>{children}</div>

  return (
    <ThemeCard className="demo-frame sink-demo rp-not-doc" appearance={appearance}>
      {(hasTabs || previewHref) && (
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
                <Eye aria-hidden="true" />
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
                <Code2 aria-hidden="true" />
                源码
              </button>
            </div>
          ) : (
            <span />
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
              <ExternalLink aria-hidden="true" />
              新窗口
            </a>
          )}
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
                {copied ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Copy aria-hidden="true" />
                )}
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
              tools?.renderCode ? (
                tools.renderCode(source, {
                  resolveImport,
                  onOpenFile: openFile,
                })
              ) : (
                <pre
                  tabIndex={0}
                  aria-label={`${activeFile?.path ?? key} 源码`}
                >
                  <code>
                    {lines.map((line, index) => (
                      <span
                        className="demo-frame__code-line"
                        data-line={index + 1}
                        key={index}
                      >
                        {line || " "}
                      </span>
                    ))}
                  </code>
                </pre>
              )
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
    </ThemeCard>
  )
}
