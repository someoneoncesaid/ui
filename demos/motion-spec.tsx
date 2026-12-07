import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import {
  Atom,
  Braces,
  ChevronDown,
  Layers,
  RotateCcw,
} from "lucide-react"
import { ReplayButton, SpecRoot, SpecSubhead } from "./spec-kit"

const durations = [
  {
    token: "--duration-instant",
    display: "--duration-instant",
    ms: 120,
    ease: "--ease-standard",
    note: "按压 · 退场",
  },
  {
    token: "--duration-fast",
    display: "--duration-fast",
    ms: 160,
    ease: "--ease-standard",
    note: "颜色 · 描边",
  },
  {
    token: "--duration",
    display: "--duration / standard",
    ms: 240,
    ease: "--ease-standard",
    note: "状态切换",
  },
  {
    token: "--duration-slow",
    display: "--duration-slow",
    ms: 480,
    ease: "--ease-enter",
    note: "指示器滑行",
  },
  {
    token: "--duration-spring",
    display: "--duration-spring",
    ms: 580,
    ease: "--ease-spring",
    note: "弹簧回弹",
  },
]

const eases = [
  { token: "--ease-standard", label: "标准", en: "Standard" },
  { token: "--ease-enter", label: "进入", en: "Enter" },
  { token: "--ease-exit", label: "退出", en: "Exit" },
  { token: "--ease-spring", label: "弹簧", en: "Spring" },
]

const layers = [
  {
    icon: Braces,
    title: "纯 CSS",
    desc: "常规状态反馈、按钮按压、浮层与折叠面板过渡、SVG 描边动画。",
    tags: ["transition", "data-starting-style", "stroke-dashoffset"],
  },
  {
    icon: Layers,
    title: "DOM + WAAPI",
    desc: "容器高度、Ghost 退场、FLIP 重排、跨项滑行与边界微抖。",
    tags: ["ResizeObserver", "FLIP", "getBoundingClientRect"],
  },
  {
    icon: Atom,
    title: "motion/react",
    desc: "文本与数值切换、数字滚轮、Tooltip 尺寸自适应与页码重排。",
    tags: ["AnimatePresence", "layout", "bounce: 0"],
  },
]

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

function DurationLanes({ replay }: { replay: number }) {
  return (
    <div className="ms-lanes">
      {durations.map((item) => (
        <div className="ms-lane" key={item.token}>
          <code>{item.display}</code>
          <span className="ms-lane__track" aria-hidden="true">
            <span
              key={`${replay}-${item.token}`}
              className="ms-lane__dot"
              style={{
                animationDuration: `var(${item.token})`,
                animationTimingFunction: `var(${item.ease})`,
              }}
            />
          </span>
          <span className="ms-lane__ms">{item.ms}ms</span>
          <span className="ms-lane__note">{item.note}</span>
        </div>
      ))}
    </div>
  )
}

function EaseCards({
  replay,
  values,
}: {
  replay: number
  values: Record<string, string>
}) {
  return (
    <div className="ms-eases">
      {eases.map((item) => (
        <div className="ms-ease" key={item.token}>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${item.label}缓动曲线`}
          >
            <line className="ms-ease__axis" x1="0" y1="100" x2="100" y2="100" />
            <line className="ms-ease__axis" x1="0" y1="0" x2="0" y2="100" />
            <line
              className="ms-ease__guide"
              x1="0"
              y1="100"
              x2="100"
              y2="0"
            />
            <path
              className="ms-ease__line"
              d={easePath(values[item.token] ?? "")}
            />
          </svg>
          <span className="ms-ease__meta">
            <strong>
              {item.label} <span>{item.en}</span>
            </strong>
            <code>{item.token}</code>
          </span>
          <span className="ms-ease__track" aria-hidden="true">
            <span
              key={`${replay}-${item.token}`}
              className="ms-ease__puck"
              style={{
                animationDuration: "var(--duration-slow)",
                animationTimingFunction: `var(${item.token})`,
              }}
            />
          </span>
        </div>
      ))}
    </div>
  )
}

function SpringCompare({ replay }: { replay: number }) {
  return (
    <div className="ms-spring">
      <div className="ms-spring__row">
        <span className="ms-spring__label">
          临界阻尼 <em>主基调</em>
        </span>
        <span className="ms-spring__track" aria-hidden="true">
          <span className="ms-spring__target" />
          <span
            key={`${replay}-spring`}
            className="ms-spring__dot ms-spring__dot--spring"
            style={{ animationDuration: "var(--duration-spring)" }}
          />
        </span>
        <code>--ease-spring</code>
      </div>

      <div className="ms-spring__row is-compare">
        <span className="ms-spring__label">
          过冲对照 <em>不使用</em>
        </span>
        <span className="ms-spring__track" aria-hidden="true">
          <span className="ms-spring__target" />
          <span
            key={`${replay}-bounce`}
            className="ms-spring__dot ms-spring__dot--bounce"
            style={{ animationDuration: "var(--duration-spring)" }}
          />
        </span>
        <code>cubic-bezier(.34, 1.56, .64, 1)</code>
      </div>
    </div>
  )
}

function LayersGrid() {
  return (
    <div className="ms-layers">
      {layers.map((layer) => {
        const Icon = layer.icon
        return (
          <article className="ms-layer" key={layer.title}>
            <span className="ms-layer__icon">
              <Icon size={15} aria-hidden="true" />
            </span>
            <div className="ms-layer__body">
              <strong>{layer.title}</strong>
              <p>{layer.desc}</p>
              <span className="ms-layer__tags">
                {layer.tags.map((tag) => (
                  <code key={tag}>{tag}</code>
                ))}
              </span>
            </div>
          </article>
        )
      })}
    </div>
  )
}

const segmentItems = ["概览", "活动", "设置"]
const staggerItems = ["重命名", "移动到", "复制链接"]

function InteractionDemos() {
  const [popupOpen, setPopupOpen] = useState(true)
  const [segment, setSegment] = useState(1)
  const [ready, setReady] = useState(false)
  const [stagger, setStagger] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="ms-demos">
      <article className="ms-demo">
        <span className="ms-demo__label">浮层 · 慢进快退</span>
        <div className="ms-popup-stage">
          <button
            type="button"
            data-slot="ms-trigger"
            className="ms-trigger"
            aria-expanded={popupOpen}
            onClick={() => setPopupOpen((open) => !open)}
          >
            菜单
            <ChevronDown size={12} aria-hidden="true" />
          </button>
          <div className="ms-popup" data-open={popupOpen} aria-hidden={!popupOpen}>
            <span className="ms-popup__item is-active">重命名</span>
            <span className="ms-popup__item">复制链接</span>
            <span className="ms-popup__item">删除</span>
          </div>
        </div>
        <span className="ms-demo__hint">入场 240ms · 退场 120ms · 可中断</span>
      </article>

      <article className="ms-demo">
        <span className="ms-demo__label">滑行指示器</span>
        <div
          className="ms-seg"
          data-ready={ready}
          style={{ "--index": segment } as CSSProperties}
        >
          <span className="ms-seg__highlight" aria-hidden="true" />
          {segmentItems.map((item, index) => (
            <button
              key={item}
              type="button"
              data-slot="ms-segment"
              aria-pressed={segment === index}
              onClick={() => setSegment(index)}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="ms-demo__hint">首帧瞬移 · 切换 420ms 弹簧滑行</span>
      </article>

      <article className="ms-demo">
        <span className="ms-demo__label">35ms 步长交错</span>
        <div className="ms-stagger" key={stagger}>
          {staggerItems.map((item, index) => (
            <span
              className="ms-stagger__item"
              key={item}
              style={{ "--i": index } as CSSProperties}
            >
              {item}
            </span>
          ))}
        </div>
        <button
          type="button"
          data-slot="ms-mini-replay"
          className="ms-mini-replay"
          onClick={() => setStagger((value) => value + 1)}
        >
          <RotateCcw size={11} aria-hidden="true" />
          重播交错
        </button>
      </article>
    </div>
  )
}

export default function MotionSpec() {
  const [laneReplay, setLaneReplay] = useState(0)
  const [easeReplay, setEaseReplay] = useState(0)
  const [springReplay, setSpringReplay] = useState(0)
  const [easeValues, setEaseValues] = useState<Record<string, string>>({})
  const readerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = readerRef.current
    if (!element) return
    const styles = getComputedStyle(element)
    setEaseValues(
      Object.fromEntries(
        eases.map((ease) => [ease.token, styles.getPropertyValue(ease.token).trim()])
      )
    )
  }, [])

  return (
    <SpecRoot name="motion">
      <span ref={readerRef} className="ts-reader" aria-hidden="true" />

      <SpecSubhead
        label="时序标尺"
        hint="同一距离，不同时长与曲线"
        action={<ReplayButton onClick={() => setLaneReplay((value) => value + 1)} />}
      />
      <DurationLanes replay={laneReplay} />

      <SpecSubhead
        label="缓动曲线"
        hint="统一在 480ms 内对比速度分布"
        action={<ReplayButton onClick={() => setEaseReplay((value) => value + 1)} />}
      />
      <EaseCards replay={easeReplay} values={easeValues} />

      <SpecSubhead
        label="弹簧落位"
        hint="临界阻尼平滑落位，不过冲"
        action={<ReplayButton onClick={() => setSpringReplay((value) => value + 1)} />}
      />
      <SpringCompare replay={springReplay} />

      <SpecSubhead label="三层实现分工" hint="按属性与测量需求选择边界" />
      <LayersGrid />

      <SpecSubhead
        label="交互演示"
        hint="浮层慢进快退 · 指示器滑行 · 交错入场"
      />
      <InteractionDemos />

      <p className="ms-note">
        启用「减少动态效果」时取消位移、缩放与交错，仅保留 120–160ms
        淡入淡出；位移动画与滚动边缘渐隐适配 RTL。
      </p>
    </SpecRoot>
  )
}
