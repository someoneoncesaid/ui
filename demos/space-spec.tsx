import { useState, type CSSProperties } from "react"
import { SpacingPreview } from "./spacing-preview"
import { SpecRoot, SpecSubhead } from "./spec-kit"

/* Visual spacing spec: the 4px scale, direction tiers with dimension
   lines, four scene layers drawn at real token sizes, and alignment /
   separator demos. Values mirror packages/ui/src/styles/tokens.css and
   the shell/panel styles noted in VISUAL_GUIDELINES.md section 4. */

type ScaleItem = {
  token: string
  px: number
  use: string
}

const scale: ScaleItem[] = [
  { token: "--space-1", px: 4, use: "标题与说明行距" },
  { token: "--space-2", px: 8, use: "图标与文字 · Stack sm · 浮层锚点距" },
  { token: "--space-3", px: 12, use: "输入横内距 · Inline · 工作区外距 · 按钮 sm" },
  { token: "--space-4", px: 16, use: "Stack 组间距 · Popover 内距 · Grid · 按钮 md" },
  { token: "--space-5", px: 20, use: "按钮 lg 横内距 · Drawer 窄屏内距" },
  { token: "--space-6", px: 24, use: "页面模块通用 · Panel 体部 · Dialog 主体 · 主区内距" },
  { token: "--space-8", px: 32, use: "大区段留白" },
  { token: "--space-12", px: 48, use: "区段最大留白" },
]

type Tier = { px: number; token: string; label: string }

const horizontalTiers: Tier[] = [
  { px: 8, token: "--space-2", label: "多列紧凑" },
  { px: 12, token: "--space-3", label: "图文与控件组" },
  { px: 16, token: "--space-4", label: "工具栏分组" },
  { px: 24, token: "--space-6", label: "层级分隔" },
]

const verticalTiers: Tier[] = [
  { px: 4, token: "--space-1", label: "标题配说明" },
  { px: 8, token: "--space-2", label: "紧凑行" },
  { px: 16, token: "--space-4", label: "Stack 组间距" },
  { px: 24, token: "--space-6", label: "页面模块" },
]

const innerTiers: Tier[] = [
  { px: 12, token: "--space-3", label: "输入横内距" },
  { px: 16, token: "--space-4", label: "Popover 内容" },
  { px: 24, token: "--space-6", label: "Dialog / Panel 主体" },
]

type Direction = "horizontal" | "vertical" | "inner"

function TierButtons({
  tiers,
  value,
  onChange,
  groupLabel,
}: {
  tiers: Tier[]
  value: number
  onChange: (px: number) => void
  groupLabel: string
}) {
  return (
    <div className="sp-tiers" role="group" aria-label={groupLabel}>
      {tiers.map((tier) => (
        <button
          key={tier.px}
          type="button"
          className="sp-tier"
          aria-pressed={value === tier.px}
          onClick={() => onChange(tier.px)}
        >
          {tier.px}px
          <span>{tier.label}</span>
        </button>
      ))}
    </div>
  )
}

function DirectionStage({
  direction,
  px,
}: {
  direction: Direction
  px: number
}) {
  const tier =
    direction === "horizontal"
      ? horizontalTiers
      : direction === "vertical"
        ? verticalTiers
        : innerTiers
  const active = tier.find((item) => item.px === px) ?? tier[0]

  if (direction === "horizontal") {
    const gapStyle = {
      width: `calc(var(${active.token}) * 1.6)`,
    } as CSSProperties
    return (
      <div className="sp-stage">
        <div className="sp-hrow" aria-hidden="true">
          <span className="sp-box sp-box--a">项目</span>
          <span className="sp-gapband sp-gapband--h" style={gapStyle}>
            <span className="sp-gapband__label">
              {active.px}px · {active.token}
            </span>
          </span>
          <span className="sp-box sp-box--b">进行中</span>
          <span className="sp-gapband sp-gapband--h" style={gapStyle} />
          <span className="sp-box sp-box--c">负责人</span>
        </div>
        <p className="sp-stage__note">
          并排兄弟的水平距离就是这段留白：{active.label}用 {active.px}px，
          按钮、标签与字段在同一行按此取档。
        </p>
      </div>
    )
  }

  if (direction === "vertical") {
    const gapStyle = {
      height: `calc(var(${active.token}) * 1.6)`,
    } as CSSProperties
    return (
      <div className="sp-stage">
        <div className="sp-vstack" aria-hidden="true">
          <span className="sp-vbox sp-box--a" />
          <span className="sp-gapband sp-gapband--v" style={gapStyle}>
            <span className="sp-gapband__label">
              {active.px}px · {active.token}
            </span>
          </span>
          <span className="sp-vbox sp-box--b" />
          <span className="sp-gapband sp-gapband--v" style={gapStyle} />
          <span className="sp-vbox sp-box--c" />
        </div>
        <p className="sp-stage__note">
          上下兄弟的垂直距离：{active.label}用 {active.px}px，
          Stack 的 gap 直接对应这一档（sm 8 / 默认 16 / lg 24）。
        </p>
      </div>
    )
  }

  return (
    <div className="sp-stage">
      <div
        className="sp-innerbox"
        style={{ padding: `calc(var(${active.token}) * 1.6)` }}
        aria-hidden="true"
      >
        <span className="sp-innerbox__content">
          <span className="sp-box sp-box--wide">内容区</span>
        </span>
        <span className="sp-innerbox__padlabel">
          {active.px}px · {active.token}
        </span>
      </div>
      <p className="sp-stage__note">
        组件内间距是内容到边框的留白（图中淡色带）：{active.label}为{" "}
        {active.px}px，与兄弟间距不是同一回事。
      </p>
    </div>
  )
}

function ScenePage() {
  return (
    <div className="sp-scene">
      <div className="sp-scene__head"><strong>页面间距</strong><span>外距归工作区 · 内距归主区</span></div>
      <div className="sp-frame sp-frame--page" aria-hidden="true">
        <span className="sp-frame__tag sp-frame__tag--tl">外距 12 · --space-3</span>
        <div className="sp-frame__main">
          <span className="sp-frame__tag sp-frame__tag--br">主区内距 24 · --space-6</span>
          <span className="sp-box sp-box--wide">Panel</span>
          <span className="sp-box sp-box--short">Panel</span>
        </div>
      </div>
      <ul className="sp-scene__list">
        <li><code>--space-3</code> 工作区外距 12px</li>
        <li><code>--space-6</code> 主区内距 24px（窄屏 16px），内容上限 1480px 与顶栏共用基准</li>
      </ul>
    </div>
  )
}

function SceneModule() {
  return (
    <div className="sp-scene">
      <div className="sp-scene__head"><strong>模块间距</strong><span>Panel 按头 / 体 / 脚分区</span></div>
      <div className="sp-frame sp-frame--panel" aria-hidden="true">
        <span className="sp-panel__head">
          <span>项目列表</span>
          <span className="sp-panel__link">导出</span>
        </span>
        <span className="sp-panel__body">
          <span className="sp-box sp-box--wide" />
          <span className="sp-box sp-box--mid" />
        </span>
        <span className="sp-panel__foot">共 24 项</span>
        <span className="sp-frame__tag sp-frame__tag--br">体部 24 · 头脚纵 16</span>
      </div>
      <ul className="sp-scene__list">
        <li><code>--space-6</code> Panel 体部内距 24px（头/脚横向同为 24）</li>
        <li><code>--space-4</code> 组间距 16px；分隔线两侧按此留白</li>
      </ul>
    </div>
  )
}

function SceneOverlay() {
  return (
    <div className="sp-scene">
      <div className="sp-scene__head"><strong>浮窗间距</strong><span>锚点距与内容内距分开算</span></div>
      <div className="sp-frame sp-frame--overlay" aria-hidden="true">
        <span className="sp-overlay__trigger">选择负责人</span>
        <span className="sp-overlay__gap">
          <span>8px 锚点距</span>
        </span>
        <span className="sp-overlay__popup">
          <span className="sp-box sp-box--row is-on">张三</span>
          <span className="sp-box sp-box--row">李四</span>
        </span>
      </div>
      <ul className="sp-scene__list">
        <li>浮层与锚点距 <code>8px</code>（sideOffset），与内容内距分开算</li>
        <li><code>--space-4</code> Popover 内容内距 16px；Menu 内距 5px 为同心例外</li>
      </ul>
    </div>
  )
}

function SceneComponent() {
  return (
    <div className="sp-scene">
      <div className="sp-scene__head"><strong>组件内间距</strong><span>输入与按钮各有尺寸配套</span></div>
      <div className="sp-frame sp-frame--component" aria-hidden="true">
        <span className="sp-comp__input">
          项目名称
          <span className="sp-comp__tick">12</span>
        </span>
        <span className="sp-comp__btn">
          <span className="sp-comp__icon" />
          保存更改
          <span className="sp-comp__tick sp-comp__tick--dark">图文 8</span>
        </span>
        <span className="sp-comp__stack">
          <span className="sp-comp__title">负责人</span>
          <span className="sp-comp__desc">选择项目负责人</span>
        </span>
      </div>
      <ul className="sp-scene__list">
        <li><code>--space-3</code> 输入横内距 12px；按钮横内距 12 / 16 / 20</li>
        <li><code>--space-2</code> 图标与文字 8px；<code>--space-1</code> 标题与说明 4px</li>
      </ul>
    </div>
  )
}

const alignModes = [
  { key: "start", label: "靠左", justify: "flex-start" },
  { key: "between", label: "两端分布", justify: "space-between" },
  { key: "center", label: "居中", justify: "center" },
  { key: "end", label: "靠右", justify: "flex-end" },
] as const

type AlignKey = (typeof alignModes)[number]["key"]

export default function SpaceSpec() {
  const [activeScale, setActiveScale] = useState("--space-6")
  const [direction, setDirection] = useState<Direction>("horizontal")
  const [hPx, setHPx] = useState(12)
  const [vPx, setVPx] = useState(16)
  const [iPx, setIPx] = useState(16)
  const [align, setAlign] = useState<AlignKey>("between")

  const scaleItem = scale.find((item) => item.token === activeScale) ?? scale[5]
  const justify =
    alignModes.find((mode) => mode.key === align)?.justify ?? "flex-start"

  return (
    <SpecRoot name="space">
      <SpacingPreview />
      <SpecSubhead
        label="基准标尺"
        hint="4px 计算单元 · 八级 token · 点选查看典型用途"
      />
      <div className="sp-scale">
        <div className="sp-scale__list" role="group" aria-label="间距刻度">
          {scale.map((item) => (
            <button
              key={item.token}
              type="button"
              className="sp-scale__item"
              aria-pressed={activeScale === item.token}
              onClick={() => setActiveScale(item.token)}
            >
              <code>{item.token}</code>
              <span className="sp-scale__track" aria-hidden="true">
                <span
                  className="sp-scale__bar"
                  style={{ width: `calc(var(${item.token}) * 3)` }}
                />
              </span>
              <span className="sp-scale__value">{item.px}px</span>
            </button>
          ))}
        </div>
        <div className="sp-scale__detail" aria-live="polite">
          <strong>
            {scaleItem.token} · {scaleItem.px}px
          </strong>
          <span
            className="sp-scale__swatch"
            style={{ width: `calc(var(${scaleItem.token}) * 4)` }}
            aria-hidden="true"
          />
          <p>{scaleItem.use}</p>
          <p className="sp-scale__fine">
            刻度没有 28 / 36 / 40 一档；更大留白依次用 --space-8（32px）、
            --space-12（48px），不写一次性数值。
          </p>
        </div>
      </div>

      <SpecSubhead
        label="按方向"
        hint="水平兄弟 · 垂直兄弟 · 组件内间距，切换档位看尺寸标注"
      />
      <div className="sp-dir-tabs" role="group" aria-label="间距方向">
        {(
          [
            ["horizontal", "水平兄弟"],
            ["vertical", "垂直兄弟"],
            ["inner", "组件内间距"],
          ] as [Direction, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className="sp-dir-tab"
            aria-pressed={direction === key}
            onClick={() => setDirection(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {direction === "horizontal" && (
        <>
          <DirectionStage direction="horizontal" px={hPx} />
          <TierButtons tiers={horizontalTiers} value={hPx} onChange={setHPx} groupLabel="水平间距档位" />
        </>
      )}
      {direction === "vertical" && (
        <>
          <DirectionStage direction="vertical" px={vPx} />
          <TierButtons tiers={verticalTiers} value={vPx} onChange={setVPx} groupLabel="垂直间距档位" />
        </>
      )}
      {direction === "inner" && (
        <>
          <DirectionStage direction="inner" px={iPx} />
          <TierButtons tiers={innerTiers} value={iPx} onChange={setIPx} groupLabel="组件内间距档位" />
        </>
      )}

      <SpecSubhead
        label="按场景层级"
        hint="页面 → 模块 → 浮窗 → 组件内，逐层收窄（图中按真实 token 绘制）"
      />
      <div className="sp-scenes">
        <ScenePage />
        <SceneModule />
        <SceneOverlay />
        <SceneComponent />
      </div>

      <SpecSubhead
        label="对齐与分隔"
        hint="同一页共用一条左缘基准；普通分组靠间距，不靠分隔线"
      />
      <div className="sp-align">
        <div className="sp-align__stage" aria-hidden="true">
          <span className="sp-align__guide">基准左缘</span>
          <div
            className="sp-align__row"
            style={{ justifyContent: justify }}
          >
            <span className="sp-box sp-box--a">搜索</span>
            <span className="sp-box sp-box--b">筛选</span>
            <span className="sp-box sp-box--c">新建项目</span>
          </div>
        </div>
        <div className="sp-align__modes" role="group" aria-label="对齐方式">
          {alignModes.map((mode) => (
            <button
              key={mode.key}
              type="button"
              className="sp-tier"
              aria-pressed={align === mode.key}
              onClick={() => setAlign(mode.key)}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <div className="sp-sep" aria-hidden="true">
          <span className="sp-sep__group">
            <span className="sp-box sp-box--a">标题</span>
            <span className="sp-box sp-box--b">说明文字</span>
          </span>
          <span className="sp-sep__line" />
          <span className="sp-sep__group">
            <span className="sp-box sp-box--c">筛选器</span>
            <span className="sp-box sp-box--b">视图切换</span>
          </span>
        </div>
        <p className="sp-stage__note">
          分隔线只出现在 Panel 头/脚、表头等结构边界，两侧留白按组间距
          16px 执行；其余分组只拉开间距，不加线。
        </p>
      </div>
    </SpecRoot>
  )
}
