import React, { useCallback, useEffect, useRef, useState } from "react"
import {
  Checkbox,
  CheckboxIndicator,
  Field,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  Switch,
  SwitchThumb,
  ThemeButton,
  type ThemeAppearance,
  type ThemeTone,
} from "@oncesaid/ui"
import {
  Check,
  ChevronDown,
  Copy,
  Moon,
  Play,
  RotateCcw,
  Sun,
} from "lucide-react"
import { useSiteTone } from "../docs-site/components/site-tone"
import { ThemeCard } from "../docs-site/components/theme-card"
import "./styles"
import "./design-tokens.css"

type TokenKind =
  | "fill"
  | "text"
  | "line"
  | "accent"
  | "accent-ink"
  | "tint"
  | "selection-fill"
  | "selection-glyph"
  | "track"
  | "thumb"
  | "status"
  | "overlay"

type TokenEntry = {
  name: string
  role: string
  kind: TokenKind
}

type TokenGroup = {
  title: string
  hint: string
  tokens: TokenEntry[]
}

const colorGroups: TokenGroup[] = [
  {
    title: "画布与表面",
    hint: "从画布到次级填充的层级",
    tokens: [
      { name: "--tile-bg", role: "画布", kind: "fill" },
      { name: "--tile-surface", role: "基础表面", kind: "fill" },
      { name: "--tile-surface-raised", role: "抬升表面", kind: "fill" },
      { name: "--tile-surface-2", role: "次级填充", kind: "fill" },
    ],
  },
  {
    title: "文字",
    hint: "三级文字层级",
    tokens: [
      { name: "--tile-ink", role: "主要文字", kind: "text" },
      { name: "--tile-ink-2", role: "次要文字", kind: "text" },
      { name: "--tile-ink-3", role: "辅助文字", kind: "text" },
    ],
  },
  {
    title: "描边与分隔",
    hint: "容器、输入与分隔线",
    tokens: [
      { name: "--tile-border", role: "容器边框", kind: "line" },
      { name: "--tile-border-strong", role: "悬停描边", kind: "line" },
      { name: "--tile-control-border", role: "输入描边", kind: "line" },
      { name: "--tile-button-border", role: "按钮描边", kind: "line" },
      { name: "--tile-rule", role: "分隔线", kind: "line" },
    ],
  },
  {
    title: "强调与操作",
    hint: "主要操作与强调反馈",
    tokens: [
      { name: "--tile-accent", role: "强调色", kind: "accent" },
      { name: "--tile-accent-hover", role: "强调色加深", kind: "accent" },
      { name: "--tile-accent-tint", role: "强调浅底", kind: "tint" },
      { name: "--tile-accent-ink", role: "强调前景", kind: "accent-ink" },
    ],
  },
  {
    title: "选择与开关",
    hint: "选择控件与开关状态",
    tokens: [
      { name: "--tile-selection-fill", role: "选择控件填充", kind: "selection-fill" },
      { name: "--tile-selection-glyph", role: "勾选符号", kind: "selection-glyph" },
      { name: "--tile-control-track", role: "开关轨道", kind: "track" },
      { name: "--tile-control-thumb-on", role: "选中滑块", kind: "thumb" },
    ],
  },
  {
    title: "状态与遮罩",
    hint: "危险、成功、警告与浮层遮罩",
    tokens: [
      { name: "--tile-danger", role: "危险", kind: "status" },
      { name: "--tile-danger-tint", role: "危险浅底", kind: "tint" },
      { name: "--tile-success", role: "成功", kind: "status" },
      { name: "--tile-warning", role: "警告", kind: "status" },
      { name: "--tile-overlay", role: "遮罩", kind: "overlay" },
    ],
  },
  {
    title: "屏幕与信号",
    hint: "嵌入式小屏与只作小圆点/LED 的信号色",
    tokens: [
      { name: "--tile-screen", role: "屏幕底", kind: "fill" },
      { name: "--tile-screen-ink", role: "屏幕字", kind: "fill" },
      { name: "--tile-signal", role: "信号橙", kind: "fill" },
      { name: "--tile-encoder-blue", role: "编码器蓝", kind: "fill" },
      { name: "--tile-encoder-green", role: "编码器绿", kind: "fill" },
      { name: "--tile-encoder-yellow", role: "屏内高亮黄", kind: "fill" },
    ],
  },
]

/* The white tone's main palette, light (left) against dark (right). Values
   mirror packages/ui/src/theme.css; the live role swatches below show the
   computed values for whichever tone is selected. */
const mainPalette: Array<{
  role: string
  token: string
  light: string
  dark: string
}> = [
  { role: "画布", token: "--tile-bg", light: "oklch(100% 0 0)", dark: "oklch(19% 0 0)" },
  { role: "基础表面", token: "--tile-surface", light: "oklch(100% 0 0)", dark: "oklch(21.5% 0 0)" },
  { role: "抬升表面", token: "--tile-surface-raised", light: "oklch(100% 0 0)", dark: "oklch(24% 0 0)" },
  { role: "次级填充", token: "--tile-surface-2", light: "oklch(97.8% 0 0)", dark: "oklch(26% 0 0)" },
  { role: "主文字", token: "--tile-ink", light: "oklch(15% 0 0)", dark: "oklch(96% 0 0)" },
  { role: "次要文字", token: "--tile-ink-2", light: "oklch(46% 0 0)", dark: "oklch(77% 0 0)" },
  { role: "边框", token: "--tile-border", light: "oklch(93.5% 0 0)", dark: "oklch(29% 0 0)" },
  { role: "输入描边", token: "--tile-control-border", light: "oklch(82% 0 0)", dark: "oklch(40% 0 0)" },
  { role: "强调", token: "--tile-accent", light: "oklch(33% 0 0)", dark: "oklch(80% 0 0)" },
  { role: "选中填充", token: "--tile-selection-fill", light: "oklch(23% 0 0)", dark: "oklch(93% 0 0)" },
  { role: "危险", token: "--tile-danger", light: "oklch(53% 0.18 10)", dark: "oklch(71% 0.155 8)" },
  { role: "成功", token: "--tile-success", light: "oklch(50% 0.12 162)", dark: "oklch(79% 0.14 162)" },
  { role: "警告", token: "--tile-warning", light: "oklch(55% 0.12 68)", dark: "oklch(83% 0.12 78)" },
  { role: "遮罩", token: "--tile-overlay", light: "rgb(15 23 42 / 32%)", dark: "rgb(15 23 42 / 32%)" },
]

const tones: Array<{
  value: ThemeTone
  label: string
  description: string
}> = [
  { value: "white", label: "White", description: "默认石墨灰，跟随明暗外观。" },
  { value: "paper", label: "Paper", description: "暖白画布与蓝色操作色。" },
  { value: "ink", label: "Ink", description: "深色表面与亮蓝强调。" },
  { value: "klein", label: "Klein", description: "纯白画布与克莱因蓝强调。" },
  {
    value: "apple",
    label: "Apple",
    description: "空气底色、墨色强调与玻璃浮层（Liquid Glass 灵感）。",
  },
  { value: "field", label: "Field", description: "白与浅灰机身、黑色小屏与信号橙；深色为常亮屏幕模式。" },
  {
    value: "canvas",
    label: "Canvas",
    description: "灰绿纸面、墨色操作与橙色选中光标。",
  },
]

const typeScale = [
  { token: "--text-lg", px: 18, rem: "1.125rem", use: "标题与强调" },
  { token: "--text-md", px: 16, rem: "1rem", use: "正文" },
  { token: "--text-sm", px: 14, rem: "0.875rem", use: "控件与次要正文" },
  { token: "--text-xs", px: 12, rem: "0.75rem", use: "标签与辅助信息" },
]

const spaces = [
  { token: "--space-1", px: 4 },
  { token: "--space-2", px: 8 },
  { token: "--space-3", px: 12 },
  { token: "--space-4", px: 16 },
  { token: "--space-5", px: 20 },
  { token: "--space-6", px: 24 },
  { token: "--space-8", px: 32 },
  { token: "--space-12", px: 48 },
]

type SpaceScene = {
  id: "page" | "module" | "overlay" | "component"
  title: string
  hint: string
  rows: { token: string; px: number; use: string }[]
}

const spaceScenes: SpaceScene[] = [
  {
    id: "page",
    title: "页面间距",
    hint: "工作区外距 12 · 主区内距 24（窄屏 16）",
    rows: [
      { token: "--space-3", px: 12, use: "工作区外距" },
      { token: "--space-6", px: 24, use: "主区内距 · 模块纵向通用间距" },
      { token: "--space-4", px: 16, use: "窄屏主区内距" },
    ],
  },
  {
    id: "module",
    title: "模块间距",
    hint: "Panel 体部 24 · 组间距 16",
    rows: [
      { token: "--space-6", px: 24, use: "Panel 体部 · Stat 内距" },
      { token: "--space-4", px: 16, use: "Stack 默认组间距 · Panel 头脚纵向" },
      { token: "--space-2", px: 8, use: "Stack 紧凑档（sm）" },
    ],
  },
  {
    id: "overlay",
    title: "浮窗间距",
    hint: "内容内距与锚点距是两回事",
    rows: [
      { token: "--space-4", px: 16, use: "Popover 内容内距" },
      { token: "--space-6", px: 24, use: "Dialog / Drawer 主体内距" },
      { token: "sideOffset", px: 8, use: "浮层与锚点距离（Combobox）" },
    ],
  },
  {
    id: "component",
    title: "组件内间距",
    hint: "输入横内距 12 · 图文间隙 8",
    rows: [
      { token: "--space-3", px: 12, use: "输入横内距 · Inline 并排" },
      { token: "--space-4", px: 16, use: "按钮横内距（md；sm 12 / lg 20）" },
      { token: "--space-2", px: 8, use: "图标与文字间隙" },
      { token: "--space-1", px: 4, use: "标题与说明的行距" },
    ],
  },
]

const radii = [
  { token: "--radius-row", px: 15 },
  { token: "--radius-control", px: 18 },
  { token: "--radius-popup", px: 26 },
  { token: "--radius-surface", px: 34 },
]

const controlSizes = [
  { token: "--control-height-sm", px: 36, label: "sm" },
  { token: "--control-height", px: 44, label: "md" },
  { token: "--control-height-lg", px: 50, label: "lg" },
]

const elevations = [
  { token: "--shadow-1", label: "静置", hint: "卡片、字段与列表" },
  { token: "--shadow-2", label: "抬升", hint: "悬停与次级浮层" },
  { token: "--shadow-3", label: "浮层", hint: "菜单、弹层与拖拽" },
]

const durations = [
  { token: "--duration-instant", ms: 120, ease: "--ease-standard", note: "状态色切换" },
  { token: "--duration-fast", ms: 160, ease: "--ease-standard", note: "悬停与按下" },
  { token: "--duration", ms: 240, ease: "--ease-standard", note: "展开与收起" },
  { token: "--duration-slow", ms: 480, ease: "--ease-enter", note: "面板进入" },
  { token: "--duration-spring", ms: 580, ease: "--ease-spring", note: "弹簧落位" },
]

const easeCards = [
  { token: "--ease-standard", label: "标准", en: "Standard" },
  { token: "--ease-enter", label: "进入", en: "Enter" },
  { token: "--ease-exit", label: "退出", en: "Exit" },
  { token: "--ease-spring", label: "弹簧", en: "Spring" },
]

const readTokens = [
  ...colorGroups.flatMap((group) => group.tokens.map((token) => token.name)),
  "--tile-font-sans",
  "--tile-font-mono",
  ...radii.map((radius) => radius.token),
  ...durations.map((duration) => duration.token),
  ...easeCards.map((ease) => ease.token),
]

const environmentOptions = [
  { value: "production", label: "生产环境" },
  { value: "preview", label: "预览环境" },
  { value: "development", label: "开发环境" },
]

function toneAppearance(tone: ThemeTone): ThemeAppearance {
  return tone === "ink" ? "dark" : "light"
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

let colorContext: CanvasRenderingContext2D | null | undefined

/* Draw the computed color on a 1×1 canvas and read the pixel back, so
   lab(), oklab() and color-mix() all display as a compact sRGB hex. */
function formatColor(raw: string) {
  if (!raw) return ""
  if (typeof document === "undefined") return raw
  if (colorContext === undefined) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    colorContext = canvas.getContext("2d", { willReadFrequently: true })
  }
  if (!colorContext) return raw
  colorContext.clearRect(0, 0, 1, 1)
  colorContext.fillStyle = "#010203"
  colorContext.fillStyle = raw
  if (
    colorContext.fillStyle === "#010203" &&
    raw.trim().toLowerCase() !== "#010203"
  ) {
    return raw
  }
  colorContext.fillRect(0, 0, 1, 1)
  const [red, green, blue, alpha] = colorContext.getImageData(0, 0, 1, 1).data
  const hex = (value: number) => value.toString(16).padStart(2, "0")
  const base = `#${hex(red)}${hex(green)}${hex(blue)}`
  return alpha === 255 ? base : `${base}${hex(alpha)}`
}

function parseEase(value: string) {
  if (!value) return null
  const bezier = value.match(/cubic-bezier\(([^)]+)\)/)
  if (bezier) {
    const numbers = bezier[1].split(",").map(Number)
    if (numbers.length === 4 && numbers.every(Number.isFinite)) {
      return { kind: "bezier" as const, values: numbers }
    }
  }
  const linear = value.match(/linear\(([^)]+)\)/)
  if (linear) {
    const numbers = linear[1]
      .split(",")
      .map((item) => Number(item.trim()))
      .filter(Number.isFinite)
    if (numbers.length > 2) return { kind: "linear" as const, values: numbers }
  }
  return null
}

function easePath(value: string) {
  const parsed = parseEase(value)
  if (!parsed) return "M 0 100 L 100 0"
  if (parsed.kind === "bezier") {
    const [a, b, c, d] = parsed.values
    return `M 0 100 C ${a * 100} ${100 - b * 100} ${c * 100} ${100 - d * 100} 100 0`
  }
  const points = parsed.values
  return points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * 100
      const y = 100 - point * 100
      return `${index === 0 ? "M" : "L"} ${x} ${y}`
    })
    .join(" ")
}

function SwatchPatch({ token }: { token: TokenEntry }) {
  const style = { "--swatch": `var(${token.name})` } as React.CSSProperties

  if (token.kind === "text") {
    return (
      <span className="dt-swatch__patch" style={style}>
        <span className="dt-swatch__text">Aa 设计</span>
      </span>
    )
  }

  if (token.kind === "line") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__line" />
      </span>
    )
  }

  if (token.kind === "accent") {
    return (
      <span className="dt-swatch__patch" style={style}>
        <span className="dt-swatch__pill">主要操作</span>
      </span>
    )
  }

  if (token.kind === "accent-ink") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__on-accent">Aa</span>
      </span>
    )
  }

  if (token.kind === "tint") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__tint">{token.role}</span>
      </span>
    )
  }

  if (token.kind === "selection-fill") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__check dt-swatch__check--fill">
          <Check size={14} strokeWidth={3} aria-hidden="true" />
        </span>
      </span>
    )
  }

  if (token.kind === "selection-glyph") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__check">
          <Check size={14} strokeWidth={3} aria-hidden="true" />
        </span>
      </span>
    )
  }

  if (token.kind === "track") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__switch dt-swatch__switch--track">
          <span className="dt-swatch__thumb dt-swatch__thumb--off" />
        </span>
      </span>
    )
  }

  if (token.kind === "thumb") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__switch dt-swatch__switch--on">
          <span className="dt-swatch__thumb dt-swatch__thumb--token" />
        </span>
      </span>
    )
  }

  if (token.kind === "status") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__status">{token.role}</span>
      </span>
    )
  }

  if (token.kind === "overlay") {
    return (
      <span className="dt-swatch__patch dt-swatch__patch--surface" style={style}>
        <span className="dt-swatch__fake">
          <span />
          <span />
          <span />
        </span>
        <span className="dt-swatch__overlay" />
      </span>
    )
  }

  return (
    <span className="dt-swatch__patch" style={style}>
      <span className="dt-swatch__fill" />
    </span>
  )
}

function Swatch({
  token,
  value,
  copied,
  onCopy,
}: {
  token: TokenEntry
  value: string
  copied: boolean
  onCopy: (name: string) => void
}) {
  const display = formatColor(value)

  return (
    <button
      type="button"
      className="dt-swatch"
      data-slot="dt-swatch"
      data-copied={copied || undefined}
      aria-label={`复制 var(${token.name})`}
      title={`${token.name}\n${display}${
        value && value !== display ? `\n计算值：${value}` : ""
      }`}
      onClick={() => onCopy(token.name)}
    >
      <SwatchPatch token={token} />
      <span className="dt-swatch__body">
        <span className="dt-swatch__name">
          <code>{token.name}</code>
          <span className="dt-swatch__copy" aria-hidden="true">
            {copied ? <Check size={11} /> : <Copy size={11} />}
          </span>
        </span>
        <span className="dt-swatch__role">{token.role}</span>
        <span className="dt-swatch__value">{display || "—"}</span>
      </span>
    </button>
  )
}

function ToneCard({
  tone,
  active,
  onSelect,
}: {
  tone: (typeof tones)[number]
  active: boolean
  onSelect: (tone: ThemeTone) => void
}) {
  const readerRef = useRef<HTMLSpanElement>(null)
  const [accent, setAccent] = useState("")

  useEffect(() => {
    const element = readerRef.current
    if (!element) return
    setAccent(
      getComputedStyle(element).getPropertyValue("--tile-accent").trim()
    )
  }, [tone])

  return (
    <button
      type="button"
      className="dt-tone"
      data-slot="dt-tone"
      aria-label={`${tone.label} 色调`}
      aria-pressed={active}
      title={tone.description}
      onClick={() => onSelect(tone.value)}
      data-sink-theme=""
      data-theme-components=""
      data-tone={tone.value}
      data-appearance={toneAppearance(tone.value)}
    >
      <span ref={readerRef} className="dt-reader" aria-hidden="true" />
      <span className="dt-tone__top">
        <span className="dt-tone__name">{tone.label}</span>
        <span className="dt-tone__dot" aria-hidden="true" />
      </span>
      <span className="dt-tone__sample">
        <span className="dt-tone__sample-title">Aa</span>
        <span className="dt-tone__sample-text">设计系统 Design</span>
        <span className="dt-tone__chips">
          <span className="dt-tone__chip dt-tone__chip--solid">操作</span>
          <span className="dt-tone__chip">次要</span>
        </span>
      </span>
      <span className="dt-tone__meta">
        <span>{tone.value}</span>
        <span className="dt-tone__value" title={accent}>
          {formatColor(accent) || "—"}
        </span>
      </span>
    </button>
  )
}

export type DesignTokensSection = "color" | "font" | "scale" | "shadow" | "motion"

export default function DesignTokens({
  only,
}: { only?: DesignTokensSection } = {}) {
  const showColor = !only || only === "color"
  const showFont = !only || only === "font"
  const showScale = !only || only === "scale"
  const showShadow = !only || only === "shadow"
  const showMotion = !only || only === "motion"
  const [tone, setTone] = useState<ThemeTone>("white")
  const [appearance, setAppearance] = useState<ThemeAppearance>("light")
  const [values, setValues] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState("")
  const [motionKey, setMotionKey] = useState(0)
  const [projectName, setProjectName] = useState("Atlas Workspace")
  const [environment, setEnvironment] = useState("production")
  const [saved, setSaved] = useState(false)
  const readerRef = useRef<HTMLDivElement>(null)
  const copyTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const element = readerRef.current
    if (!element) return
    const styles = getComputedStyle(element)
    const next: Record<string, string> = {}
    for (const name of readTokens) {
      next[name] = styles.getPropertyValue(name).trim()
    }
    setValues(next)
  }, [tone, appearance])

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  // Follow the site-wide tone from the header switch until the reader
  // picks a tone locally on this page.
  const siteTone = useSiteTone()
  const toneTouched = useRef(false)
  useEffect(() => {
    if (toneTouched.current) return
    setTone(siteTone)
    setAppearance(toneAppearance(siteTone))
  }, [siteTone])

  const chooseTone = (nextTone: ThemeTone) => {
    toneTouched.current = true
    setTone(nextTone)
    setAppearance(toneAppearance(nextTone))
    setSaved(false)
  }

  const copyToken = useCallback((name: string) => {
    void writeClipboard(`var(${name})`).then((ok) => {
      if (!ok) return
      setCopied(name)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(""), 1800)
    })
  }, [])

  const resetPreview = () => {
    setProjectName("Atlas Workspace")
    setEnvironment("production")
    setSaved(false)
  }

  return (
    <ThemeCard className="dt-root" tone={tone} appearance={appearance}>
      <div ref={readerRef} className="dt-reader" aria-hidden="true" />

      <header className="dt-toolbar">
        <div className="dt-toolbar__title">
          <p className="dt-eyebrow">DESIGN TOKENS</p>
          <p className="dt-title">
            主题 Token
            <span className="dt-context">
              <span className="dt-context__dot" aria-hidden="true" />
              <code>{tone}</code>
              <span aria-hidden="true">·</span>
              <span>{appearance === "dark" ? "深色" : "浅色"}</span>
            </span>
          </p>
        </div>
        <div className="dt-appearance" role="group" aria-label="预览外观">
          <button
            type="button"
            data-slot="dt-appearance"
            aria-pressed={appearance === "light"}
            onClick={() => setAppearance("light")}
          >
            <Sun size={13} aria-hidden="true" />
            浅色
          </button>
          <button
            type="button"
            data-slot="dt-appearance"
            aria-pressed={appearance === "dark"}
            onClick={() => setAppearance("dark")}
          >
            <Moon size={13} aria-hidden="true" />
            深色
          </button>
        </div>
      </header>

      {showColor && (<>
      <section className="dt-section" aria-labelledby="dt-palette">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-palette">
            <span className="dt-section__index">00</span>
            主要配色
          </h3>
          <p className="dt-section__hint">
            默认 white 色调的浅色与深色对照；其余色调见下方色调库。
          </p>
        </div>

        <div className="dt-palette">
          {(["light", "dark"] as const).map((mode) => (
            <div className="dt-palette__column" key={mode}>
              <div className="dt-palette__mode">
                {mode === "light" ? "浅色 Light" : "深色 Dark"}
              </div>
              {mainPalette.map((entry) => (
                <div className="dt-palette__row" key={entry.token}>
                  <span
                    className="dt-palette__swatch"
                    style={{ background: entry[mode] }}
                    aria-hidden="true"
                  />
                  <span className="dt-palette__meta">
                    <span className="dt-palette__role">{entry.role}</span>
                    <code>{entry.token}</code>
                  </span>
                  <span className="dt-palette__value">{entry[mode]}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      </>)}

      {showColor && (<>
      <section className="dt-preview" aria-label="实时预览">
        <div className="dt-preview__intro">          <p className="dt-eyebrow">LIVE PREVIEW</p>
          <h3>项目设置</h3>
          <p>
            当前 token 在真实控件中的呈现。切换色调与外观，下方的色板与状态会同步更新。
          </p>
          <div className="dt-preview__chips" aria-hidden="true">
            <span className="dt-chip-token">--radius-control</span>
            <span className="dt-chip-token">--control-height</span>
            <span className="dt-chip-token">--tile-accent</span>
          </div>
        </div>

        <div className="dt-preview__form">
          <Field>
            <FieldLabel>项目名称</FieldLabel>
            <Input
              value={projectName}
              onValueChange={(value) => {
                setProjectName(value)
                setSaved(false)
              }}
            />
          </Field>

          <Select
            label="部署环境"
            items={environmentOptions}
            value={environment}
            onValueChange={(value) => {
              if (value) {
                setEnvironment(value)
                setSaved(false)
              }
            }}
          >
            <SelectTrigger>
              <SelectValue />
              <ChevronDown aria-hidden="true" />
            </SelectTrigger>
            <SelectContent>
              {environmentOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                  <SelectItemIndicator>
                    <Check aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="dt-preview__row">
            <label className="dt-preview__check">
              <Checkbox defaultChecked>
                <CheckboxIndicator>
                  <Check aria-hidden="true" />
                </CheckboxIndicator>
              </Checkbox>
              启用自动部署
            </label>
            <span className="dt-preview__badge">推荐</span>
          </div>

          <div className="dt-preview__row">
            <span className="dt-preview__switch">
              <strong>每周摘要</strong>
              <span>每周一汇总工作区活动</span>
            </span>
            <Switch defaultChecked aria-label="每周摘要">
              <SwitchThumb />
            </Switch>
          </div>
        </div>

        <div className="dt-preview__actions">
          <ThemeButton
            variant="primary"
            size="sm"
            onClick={() => setSaved(true)}
            disabled={saved || !projectName.trim()}
          >
            <Check size={14} aria-hidden="true" />
            {saved ? "已保存" : "保存更改"}
          </ThemeButton>
          <ThemeButton variant="secondary" size="sm" onClick={resetPreview}>
            <RotateCcw size={14} aria-hidden="true" />
            重置
          </ThemeButton>
          <span className="dt-preview__note" aria-live="polite">
            {saved ? "更改已应用到当前预览" : "所有更改仅在本地演示"}
          </span>
        </div>
      </section>

      </>)}

      {showColor && (<>
      <section className="dt-section" aria-labelledby="dt-tones">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-tones">
            <span className="dt-section__index">01</span>
            色调库
          </h3>
          <p className="dt-section__hint">
            点击卡片切换色调；尺寸与状态规则保持一致。
          </p>
        </div>

        <div className="dt-tones">
          {tones.map((item) => (
            <ToneCard
              key={item.value}
              tone={item}
              active={tone === item.value}
              onSelect={chooseTone}
            />
          ))}
        </div>
      </section>

      </>)}

      {showColor && (<>
      <section className="dt-section" aria-labelledby="dt-colors">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-colors">
            <span className="dt-section__index">02</span>
            颜色角色
          </h3>
          <p className="dt-section__hint" role="status" aria-live="polite">
            {copied ? `已复制 var(${copied})` : "点击任意色板复制 CSS 变量"}
          </p>
        </div>

        <div className="dt-color-groups">
          {colorGroups.map((group) => {
            const columns = group.tokens.length === 5 ? 3 : group.tokens.length
            return (
              <div className="dt-color-group" key={group.title}>
                <div className="dt-subhead">
                  {group.title}
                  <span>{group.hint}</span>
                </div>
                <div
                  className="dt-swatches"
                  style={
                    { "--cols": columns } as React.CSSProperties
                  }
                >
                  {group.tokens.map((token) => (
                    <Swatch
                      key={token.name}
                      token={token}
                      value={values[token.name] ?? ""}
                      copied={copied === token.name}
                      onCopy={copyToken}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <p className="dt-note">
          色板数值转换为 sRGB hex，透明度以第 8 位表示；悬停可查看浏览器计算值。
        </p>
      </section>

      </>)}

      {showFont && (<>
      <section className="dt-section" aria-labelledby="dt-type">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-type">
            <span className="dt-section__index">03</span>
            排版
          </h3>
          <p className="dt-section__hint">
            基准根字号 16px，控件文本 14px；字体沿用系统栈，不加载额外字体文件。
          </p>
        </div>

        <div className="dt-type-list">
          {typeScale.map((item) => (
            <div className="dt-type-row" key={item.token}>
              <span className="dt-type-row__meta">
                <code>{item.token}</code>
                <span>
                  {item.px}px / {item.rem}
                </span>
                <span>{item.use}</span>
              </span>
              <span
                className="dt-type-row__sample"
                style={{ "--fs": `var(${item.token})` } as React.CSSProperties}
              >
                Aa 设计系统 Design 0123
              </span>
            </div>
          ))}
        </div>

        <div className="dt-weights" aria-label="字重">
          <span style={{ fontWeight: 400 }}>400 Regular</span>
          <span style={{ fontWeight: 500 }}>500 Medium</span>
          <span style={{ fontWeight: 600 }}>600 Semibold</span>
          <span style={{ fontWeight: 650 }}>650 Emphasis</span>
        </div>

        <div className="dt-fonts">
          <div className="dt-font">
            <div className="dt-font__head">
              <strong>Sans</strong>
              <code>--tile-font-sans</code>
            </div>
            <p
              className="dt-font__sample"
              style={{ fontFamily: "var(--tile-font-sans)" }}
            >
              Aa 设计系统 Design
            </p>
            <p className="dt-font__value" title={values["--tile-font-sans"]}>
              {values["--tile-font-sans"] || "—"}
            </p>
          </div>
          <div className="dt-font">
            <div className="dt-font__head">
              <strong>Mono</strong>
              <code>--tile-font-mono</code>
            </div>
            <p
              className="dt-font__sample"
              style={{ fontFamily: "var(--tile-font-mono)" }}
            >
              Aa 0123 {"{ }"}
            </p>
            <p className="dt-font__value" title={values["--tile-font-mono"]}>
              {values["--tile-font-mono"] || "—"}
            </p>
          </div>
        </div>
      </section>

      </>)}

      {showScale && (<>
      <section className="dt-section" aria-labelledby="dt-scale">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-scale">
            <span className="dt-section__index">04</span>
            间距、圆角与尺寸
          </h3>
          <p className="dt-section__hint">
            以 4px 为基准的间距，配合四级圆角（默认 15 / 18 / 26 / 34px，field 色调收紧为 8 / 10 / 12 / 12px）。
          </p>
        </div>

        <div className="dt-scale">
          <div className="dt-scale__group">
            <div className="dt-subhead">
              间距
              <span>4px 基准，共 8 级</span>
            </div>
            <div className="dt-space-list">
              {spaces.map((item) => (
                <div className="dt-space" key={item.token}>
                  <code>{item.token}</code>
                  <span className="dt-space__track">
                    <span
                      className="dt-space__bar"
                      style={
                        { "--w": `var(${item.token})` } as React.CSSProperties
                      }
                    />
                  </span>
                  <span className="dt-space__value">{item.px}px</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dt-scale__group">
            <div className="dt-subhead">
              按场景取间距
              <span>页面 → 模块 → 浮窗 → 组件内，逐层收窄</span>
            </div>
            <div className="dt-scenes">
              {spaceScenes.map((scene) => (
                <div className="dt-scene" key={scene.id}>
                  <div className="dt-scene__head">
                    <strong>{scene.title}</strong>
                    <span>{scene.hint}</span>
                  </div>
                  <div className={`dt-scene__mock dt-scene__mock--${scene.id}`} aria-hidden="true">
                    {scene.id === "page" && (
                      <>
                        <span className="dt-mock__outer" />
                        <span className="dt-mock__inner">
                          <span className="dt-mock__bar dt-mock__bar--wide" />
                          <span className="dt-mock__bar" />
                        </span>
                      </>
                    )}
                    {scene.id === "module" && (
                      <>
                        <span className="dt-mock__panelhead" />
                        <span className="dt-mock__inner">
                          <span className="dt-mock__bar" />
                          <span className="dt-mock__bar dt-mock__bar--short" />
                        </span>
                      </>
                    )}
                    {scene.id === "overlay" && (
                      <>
                        <span className="dt-mock__trigger" />
                        <span className="dt-mock__popup">
                          <span className="dt-mock__bar dt-mock__bar--wide" />
                          <span className="dt-mock__bar" />
                        </span>
                      </>
                    )}
                    {scene.id === "component" && (
                      <>
                        <span className="dt-mock__input">项目名称</span>
                        <span className="dt-mock__btn">
                          <span className="dt-mock__icon" />
                          保存更改
                        </span>
                      </>
                    )}
                  </div>
                  <div className="dt-scene__rows">
                    {scene.rows.map((row) => (
                      <div className="dt-scene__row" key={row.token + row.use}>
                        <code>{row.token}</code>
                        <span className="dt-scene__use">{row.use}</span>
                        <span className="dt-scene__value">{row.px}px</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dt-scale__group">
            <div className="dt-subhead">
              圆角
              <span>控件、弹层与内容容器</span>
            </div>
            <div className="dt-radii">
              {radii.map((item) => (
                <div className="dt-radius" key={item.token}>
                  <span
                    className="dt-radius__shape"
                    style={
                      { "--r": `var(${item.token})` } as React.CSSProperties
                    }
                  >
                    {values[item.token] || `${item.px}px`}
                  </span>
                  <span className="dt-radius__label">
                    <code>{item.token}</code>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="dt-scale__group">
            <div className="dt-subhead">
              控件高度
              <span>sm 工具栏同排 · md 表单默认 · lg 强调操作</span>
            </div>
            <div className="dt-sizes">
              {controlSizes.map((item) => (
                <div className="dt-size" key={item.token}>
                  <code>{item.token}</code>
                  <span
                    className="dt-size__control"
                    style={
                      { "--h": `var(${item.token})` } as React.CSSProperties
                    }
                  >
                    <span>{item.label} 按钮</span>
                  </span>
                  <span className="dt-size__value">{item.px}px</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      </>)}

      {showShadow && (<>
      <section className="dt-section" aria-labelledby="dt-elevation">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-elevation">
            <span className="dt-section__index">05</span>
            阴影
          </h3>
          <p className="dt-section__hint">
            阴影由主题计算；暗色外观使用更深的扩散，避免浮层与背景粘连。
          </p>
        </div>

        <div className="dt-elevations">
          {elevations.map((item) => (
            <div className="dt-elevation" key={item.token}>
              <span
                className="dt-elevation__card"
                style={
                  { "--shadow": `var(${item.token})` } as React.CSSProperties
                }
              >
                <span className="dt-elevation__line dt-elevation__line--title" />
                <span className="dt-elevation__line" />
                <span className="dt-elevation__line dt-elevation__line--short" />
              </span>
              <span className="dt-elevation__meta">
                <span>
                  <strong>{item.label}</strong>
                  <span className="dt-elevation__hint">{item.hint}</span>
                </span>
                <code>{item.token}</code>
              </span>
            </div>
          ))}
        </div>
      </section>

      </>)}

      {showMotion && (<>
      <section className="dt-section" aria-labelledby="dt-motion">
        <div className="dt-section__head">
          <h3 className="dt-section__title" id="dt-motion">
            <span className="dt-section__index">06</span>
            动效
          </h3>
          <button
            type="button"
            className="dt-replay"
            data-slot="dt-replay"
            onClick={() => setMotionKey((key) => key + 1)}
          >
            <Play size={11} aria-hidden="true" />
            重播动画
          </button>
        </div>

        <div className="dt-motion">
          {durations.map((item) => (
            <div className="dt-motion__row" key={item.token}>
              <code>{item.token}</code>
              <span className="dt-motion__track" aria-hidden="true">
                <span
                  key={`${motionKey}-${item.token}`}
                  className="dt-motion__dot"
                  style={{
                    animationDuration: `var(${item.token})`,
                    animationTimingFunction: `var(${item.ease})`,
                  }}
                />
              </span>
              <span className="dt-motion__value">{item.ms}ms</span>
            </div>
          ))}
        </div>

        <div className="dt-eases">
          {easeCards.map((item) => (
            <div className="dt-ease" key={item.token}>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                role="img"
                aria-label={`${item.label}缓动曲线`}
              >
                <title>{values[item.token]}</title>
                <line
                  className="dt-ease__axis"
                  x1="0"
                  y1="100"
                  x2="100"
                  y2="100"
                />
                <line
                  className="dt-ease__axis"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="100"
                />
                <line
                  className="dt-ease__guide"
                  x1="0"
                  y1="100"
                  x2="100"
                  y2="0"
                />
                <path
                  className="dt-ease__line"
                  d={easePath(values[item.token] ?? "")}
                />
              </svg>
              <span className="dt-ease__meta">
                <strong>
                  {item.label} <span>{item.en}</span>
                </strong>
                <code>{item.token}</code>
              </span>
            </div>
          ))}
        </div>

        <p className="dt-note">
          组件可拥有独立时序；当系统启用“减少动态效果”时，位移与缩放会被取消，仅保留必要的淡入淡出。
        </p>
      </section>
          </>)}
    </ThemeCard>
  )
}
