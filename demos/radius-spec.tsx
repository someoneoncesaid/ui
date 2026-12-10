import { useState, type CSSProperties } from "react"
import { Check } from "lucide-react"
import { SpecRoot, SpecSubhead } from "./spec-kit"

const tiers = [
  {
    token: "--radius-row",
    name: "Row",
    px: 15,
    use: "列表行 · sm 按钮 · Tabs · 时间线",
    kind: "row" as const,
  },
  {
    token: "--radius-control",
    name: "Control",
    px: 18,
    use: "按钮 · 输入框 · Tooltip · OTP",
    kind: "control" as const,
  },
  {
    token: "--radius-popup",
    name: "Popup",
    px: 26,
    use: "Menu · Select · Toast · Calendar",
    kind: "popup" as const,
  },
  {
    token: "--radius-surface",
    name: "Surface",
    px: 34,
    use: "ThemeRoot · Dialog · Card · Tree",
    kind: "surface" as const,
  },
]

const outers = [
  { key: "control", token: "--radius-control", px: 18, label: "Control" },
  { key: "popup", token: "--radius-popup", px: 26, label: "Popup" },
  { key: "surface", token: "--radius-surface", px: 34, label: "Surface" },
]

const paddings = [2, 3, 4, 5, 6]

const micros = [
  { label: "Checkbox", px: 5 },
  { label: "kbd", px: 5 },
  { label: "Command", px: 8 },
  { label: "Tree", px: 10 },
  { label: "TriggerMenu", px: 12 },
]

function TierMock({ kind }: { kind: (typeof tiers)[number]["kind"] }) {
  if (kind === "row") {
    return (
      <span className="rs-mock rs-mock--row">
        <span className="rs-mock__avatar" aria-hidden="true" />
        <span className="rs-mock__lines" aria-hidden="true">
          <span />
          <span />
        </span>
        <span className="rs-mock__chev" aria-hidden="true">
          ›
        </span>
      </span>
    )
  }

  if (kind === "control") {
    return (
      <span className="rs-mock rs-mock--control">
        <span>保存更改</span>
        <span className="rs-mock__key">⌘S</span>
      </span>
    )
  }

  if (kind === "popup") {
    return (
      <span className="rs-mock rs-mock--popup">
        <span className="rs-mock__item is-active">
          <span className="rs-mock__dot" aria-hidden="true" />
          已选择
        </span>
        <span className="rs-mock__item">另一选项</span>
      </span>
    )
  }

  return (
    <span className="rs-mock rs-mock--surface">
      <span className="rs-mock__eyebrow">SURFACE</span>
      <strong>项目设置</strong>
      <span className="rs-mock__line" aria-hidden="true" />
      <span className="rs-mock__line is-short" aria-hidden="true" />
    </span>
  )
}

function Concentric() {
  const [outerKey, setOuterKey] = useState("popup")
  const [padding, setPadding] = useState(5)
  const outer = outers.find((item) => item.key === outerKey) ?? outers[1]
  const innerPx = outer.px - padding

  return (
    <div className="rs-conc">
      <div className="rs-conc__controls">
        <div className="rs-conc__group">
          <span className="rs-conc__label">外框</span>
          <div className="rs-choice" role="group" aria-label="外框圆角">
            {outers.map((item) => (
              <button
                key={item.key}
                type="button"
                data-slot="rs-choice"
                aria-pressed={outerKey === item.key}
                onClick={() => setOuterKey(item.key)}
              >
                {item.label}
                <span>{item.px}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rs-conc__group">
          <span className="rs-conc__label">内边距</span>
          <div className="rs-choice rs-choice--tight" role="group" aria-label="内边距">
            {paddings.map((value) => (
              <button
                key={value}
                type="button"
                data-slot="rs-choice"
                aria-pressed={padding === value}
                onClick={() => setPadding(value)}
              >
                {value}px
              </button>
            ))}
          </div>
        </div>

        <div className="rs-conc__formula">
          <span>内层圆角</span>
          <code>
            calc(var({outer.token}) - {padding}px) = {innerPx}px
          </code>
        </div>
        <p className="rs-conc__note">
          内层贴合外壳内壁时，四角间距应保持相等；不要沿用外层半径。
        </p>
      </div>

      <div className="rs-conc__preview">
        <div
          className="rs-frame"
          style={
            {
              "--outer": `var(${outer.token})`,
              "--pad": `${padding}px`,
            } as CSSProperties
          }
        >
          <div className="rs-frame__inner">
            <span className="rs-frame__badge">内层圆角</span>
            <strong>{innerPx}px</strong>
          </div>
        </div>

        <div className="rs-compare" aria-label="同心与失衡对照">
          <div className="rs-compare__item">
            <span className="rs-compare__swatch">
              <span
                className="rs-compare__inner"
                style={{ "--inner-radius": "15px" } as CSSProperties}
              />
            </span>
            <span>
              同心 <strong>15px</strong>
            </span>
          </div>
          <div className="rs-compare__item is-wrong">
            <span className="rs-compare__swatch">
              <span
                className="rs-compare__inner"
                style={{ "--inner-radius": "20px" } as CSSProperties}
              />
            </span>
            <span>
              未递减 <strong>20px</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Nesting() {
  return (
    <div className="rs-nest">
      <div className="rs-nest__surface">
        <span className="rs-nest__tag">
          Surface 34 · 内距 24（--space-6）
        </span>
        <div className="rs-nest__stack">
          <span className="rs-nest__rowhead">
            标题行 <em>组间距 16（--space-4）</em>
          </span>
          <div className="rs-nest__controls">
            <span className="rs-nest__btn">保存更改</span>
            <span className="rs-nest__input">项目名称</span>
            <span className="rs-nest__badge">进行中</span>
          </div>
          <span className="rs-nest__note">
            浮动控件保留各自圆角（Control 18 / 胶囊），不按外层递减
          </span>
        </div>
      </div>
      <ul className="rs-nest__rules">
        <li>
          <strong>间距单层负责</strong>
          同一方向的边缘留白只由容器 padding 或子项 margin 一层承担，不要父子叠加。
        </li>
        <li>
          <strong>圆角分两类</strong>
          贴边内层按同心递减；浮在内距之内的控件保留自身 token。
        </li>
        <li>
          <strong>层级逐层变化</strong>
          表面按画布 → surface → raised → tint 逐级降，不叠同层同色无边界表面。
        </li>
      </ul>
    </div>
  )
}

function Shapes() {
  return (
    <div className="rs-shapes">
      <article className="rs-shape-card">
        <SpecSubhead label="胶囊" hint="999px · 宽高不等" />
        <div className="rs-shape-card__stage">
          <span className="rs-switch">
            <span aria-hidden="true" />
          </span>
          <span className="rs-badge">推荐</span>
          <span className="rs-progress">
            <span aria-hidden="true" />
          </span>
        </div>
      </article>

      <article className="rs-shape-card">
        <SpecSubhead label="正圆" hint="50% · 严格 1:1" />
        <div className="rs-shape-card__stage">
          <span className="rs-radio">
            <span aria-hidden="true" />
          </span>
          <span className="rs-avatar">A</span>
          <span className="rs-day">12</span>
        </div>
      </article>

      <article className="rs-shape-card">
        <SpecSubhead label="继承与清零" hint="贴合内壁 · 外层裁切" />
        <div className="rs-shape-card__stage">
          <span className="rs-crop">
            <span aria-hidden="true" />
          </span>
          <span className="rs-group">
            <span className="is-active">日</span>
            <span>周</span>
            <span>月</span>
          </span>
        </div>
      </article>

      <article className="rs-shape-card">
        <SpecSubhead label="微型控件" hint="边长 < 24px 独立收敛" />
        <div className="rs-minis">
          {micros.map((item) => (
            <span className="rs-mini" key={item.label}>
              <span
                className="rs-mini__box"
                style={{ "--r": `${item.px}px` } as CSSProperties}
                aria-hidden="true"
              >
                {item.label === "Checkbox" ? <Check size={9} /> : item.px}
              </span>
              <span className="rs-mini__label">
                {item.label} <em>{item.px}px</em>
              </span>
            </span>
          ))}
        </div>
      </article>
    </div>
  )
}

function Scenes() {
  return (
    <div className="rs-scenes">
      <article className="rs-scene">
        <div className="rs-scene__stage">
          <div className="rs-scene-surface">
            <span className="rs-scene-surface__badge">已选中</span>
            <strong>项目设置</strong>
            <span className="rs-scene-surface__line" aria-hidden="true" />
            <span className="rs-scene-surface__line is-short" aria-hidden="true" />
          </div>
        </div>
        <div className="rs-scene__meta">
          <strong>卡片与内容表面</strong>
          <span>34px + 1px 描边 + 16–24px 内边距</span>
        </div>
      </article>

      <article className="rs-scene">
        <div className="rs-scene__stage">
          <div className="rs-scene-menu">
            <span className="is-active">重命名</span>
            <span>复制链接</span>
            <span>删除</span>
          </div>
        </div>
        <div className="rs-scene__meta">
          <strong>浮层菜单</strong>
          <span>26px + 5px 内边距 + 浮层阴影</span>
        </div>
      </article>

      <article className="rs-scene">
        <div className="rs-scene__stage">
          <div className="rs-scene-toolbar">
            <span className="rs-scene-toolbar__highlight" aria-hidden="true" />
            <span className="is-active">日</span>
            <span>周</span>
            <span>月</span>
          </div>
        </div>
        <div className="rs-scene__meta">
          <strong>工具栏与分段控件</strong>
          <span>18px + 4px 内边距 · md 44px</span>
        </div>
      </article>

      <article className="rs-scene">
        <div className="rs-scene__stage rs-scene__stage--drawers">
          <span className="rs-scene-drawer">
            <span aria-hidden="true" />
          </span>
          <span className="rs-scene-sheet">
            <span className="rs-scene-sheet__handle" aria-hidden="true" />
          </span>
        </div>
        <div className="rs-scene__meta">
          <strong>抽屉与底部面板</strong>
          <span>游离侧 22px · 底部面板顶部 34px</span>
        </div>
      </article>

      <article className="rs-scene">
        <div className="rs-scene__stage rs-scene__stage--media">
          <span className="rs-scene-image">
            <em>26</em>
          </span>
          <span className="rs-scene-scroll">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </span>
        </div>
        <div className="rs-scene__meta">
          <strong>媒体与列表裁切</strong>
          <span>Carousel 26px · ScrollArea 34px</span>
        </div>
      </article>
    </div>
  )
}

export default function RadiusSpec() {
  return (
    <SpecRoot name="radius">
      <SpecSubhead
        label="四级基础圆角"
        hint="同一层级共用一档；嵌套时内层按间距递减"
      />

      <div className="rs-scale">
        {tiers.map((tier) => (
          <article
            className="rs-tier"
            key={tier.token}
            style={{ "--tier-radius": `var(${tier.token})` } as CSSProperties}
          >
            <div className="rs-tier__stage">
              <TierMock kind={tier.kind} />
            </div>
            <div className="rs-tier__meta">
              <span className="rs-tier__row">
                <strong>{tier.name}</strong>
                <span className="rs-tier__px">{tier.px}px</span>
              </span>
              <code>{tier.token}</code>
              <span className="rs-tier__use">{tier.use}</span>
            </div>
          </article>
        ))}
      </div>

      <SpecSubhead
        label="同心嵌套"
        hint="内层圆角 = 外层圆角 − 内边距"
      />
      <Concentric />

      <SpecSubhead
        label="模块嵌套"
        hint="间距一层负责；圆角分贴边与浮动"
      />
      <Nesting />

      <SpecSubhead
        label="特殊形态"
        hint="胶囊、正圆、继承清零与微型控件"
      />
      <Shapes />

      <SpecSubhead
        label="常见场景组合"
        hint="把标尺落到真实容器上"
      />
      <Scenes />
    </SpecRoot>
  )
}
