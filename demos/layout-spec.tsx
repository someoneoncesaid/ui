import { useState } from "react"
import { SpecRoot, SpecSubhead } from "./spec-kit"

/* Visual layout spec: who owns each layer's spacing (with a wrong
   double-padding comparison), flush vs floating radius jobs, surface
   depth steps, and the shell alignment基准. Sizes are the real token
   values from VISUAL_GUIDELINES section 4 and the radius rules. */

function ChainDemo() {
  const [wrong, setWrong] = useState(false)
  const [annotate, setAnnotate] = useState(true)

  return (
    <div>
      <div className="ly-chainstage">
        {annotate && (
          <span className="ly-tag ly-tag--page">
            页面主区负责边缘留白 · 内距 24（--space-6）
          </span>
        )}
        <div className="ly-panel">
          <div className="ly-panel__head">
            <span className="ly-panel__titles">
              <strong>项目列表</strong>
              <small>标题与说明的行距由头部负责 · 4px</small>
            </span>
            <span className="ly-chipbtn">导出</span>
          </div>
          <div className={`ly-panel__body${wrong ? " is-wrong" : ""}`}>
            {annotate && (
              <span className="ly-guide" aria-hidden="true">
                <em>体部左缘</em>
              </span>
            )}
            <div className="ly-stack">
              <div className="ly-row ly-row--first">
                <strong>进行中的项目</strong>
                <span className="ly-badge">5 个</span>
              </div>
              <div className="ly-row ly-row--controls">
                <span className="ly-inputmock">搜索项目、编号或负责人</span>
                <span className="ly-btnmock">新建项目</span>
              </div>
              <div className="ly-row ly-row--line">
                <span />
              </div>
            </div>
            {annotate && (
              <span className="ly-tag ly-tag--body">
                Panel 体部内距 24 · 组间距 16 由 Stack 负责
              </span>
            )}
            {wrong && (
              <span className="ly-wrongnote">
                ✗ 子项又加 margin：同一方向双层留白，左缘越过基准线
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="ly-controlsbar">
        <div className="ly-seg" role="group" aria-label="嵌套示范模式">
          <button
            type="button"
            aria-pressed={!wrong}
            onClick={() => setWrong(false)}
          >
            正确：一层负责
          </button>
          <button
            type="button"
            aria-pressed={wrong}
            onClick={() => setWrong(true)}
          >
            错误：双层留白
          </button>
        </div>
        <button
          type="button"
          className="ly-toggle"
          aria-pressed={annotate}
          onClick={() => setAnnotate((value) => !value)}
        >
          归属标注{annotate ? "开" : "关"}
        </button>
      </div>
      <p className="ly-note">
        页面（24）→ Panel（体部 24、头脚纵 16）→ Stack（组间距 16）→
        控件（输入横内距 12）：每层只做自己那一级。切到错误模式可看到
        首行与控件行越过体部左缘基准线——多出的留白没有任何层负责。
      </p>
    </div>
  )
}

function RadiusJobs() {
  return (
    <div className="ly-radiusjobs">
      <figure className="ly-job">
        <div className="ly-menu" aria-hidden="true">
          <span className="ly-menu__ring" />
          <span className="ly-menu__item is-on">重命名</span>
          <span className="ly-menu__item">复制链接</span>
          <span className="ly-menu__item">删除</span>
        </div>
        <figcaption>
          <strong>贴边内层 · 同心递减</strong>
          <span>
            Menu 外层 Popup 26 − 内距 5 − 边框 1 = 选项圆角 20px
            （`calc(--radius-popup - 6px)`），与外壳共用同一条弧线中心。
          </span>
        </figcaption>
      </figure>
      <figure className="ly-job">
        <div className="ly-floatpanel" aria-hidden="true">
          <span className="ly-floatbtn">保存更改</span>
          <span className="ly-floatinput">项目名称</span>
        </div>
        <figcaption>
          <strong>浮动控件 · 保留自身 token</strong>
          <span>
            容器内距 24 ≥ 16 时两层是独立表面，按钮与字段保留 Control
            圆角 18px，不随 Surface 34px 递减。
          </span>
        </figcaption>
      </figure>
    </div>
  )
}

const surfaceSteps = [
  { name: "画布", token: "--tile-bg", use: "最底层背景", cls: "ly-step--bg" },
  {
    name: "基础表面",
    token: "--surface-1",
    use: "卡片与面板默认面",
    cls: "ly-step--s1",
  },
  {
    name: "抬升表面",
    token: "--surface-2",
    use: "浮层与可操作卡片，配阴影",
    cls: "ly-step--s2",
  },
  {
    name: "次级填充",
    token: "--tile-surface-2",
    use: "标签、弱底与选中底板",
    cls: "ly-step--tint",
  },
]

function SurfaceDepth() {
  return (
    <div className="ly-surfaces">
      <div className="ly-ladder" aria-hidden="true">
        {surfaceSteps.map((step, index) => (
          <div
            key={step.token}
            className={`ly-step ${step.cls}`}
            style={{ marginInlineStart: `${index * 26}px` }}
          >
            <strong>{step.name}</strong>
            <code>{step.token}</code>
            <span>{step.use}</span>
          </div>
        ))}
      </div>
      <div className="ly-depthcompare">
        <div className="ly-depthmini ly-depthmini--wrong" aria-hidden="true">
          <span className="ly-depthmini__outer">
            <span className="ly-depthmini__inner" />
          </span>
          <em>同层同色套娃 ✗ 无边界，深度不可见</em>
        </div>
        <div className="ly-depthmini" aria-hidden="true">
          <span className="ly-depthmini__outer ly-depthmini__outer--right">
            <span className="ly-depthmini__inner ly-depthmini__inner--right" />
          </span>
          <em>逐级变化 ✓ 边框或抬升面区分深度</em>
        </div>
      </div>
    </div>
  )
}

function ShellAlign() {
  return (
    <div className="ly-shellstage">
      <span className="ly-tag ly-tag--shell">工作区外距 12 · --space-3</span>
      <span className="ly-guide ly-guide--shell" aria-hidden="true">
        <em>同一左缘</em>
      </span>
      <div className="ly-shell__header">
        <div className="ly-shell__col ly-shell__col--head">
          <strong>项目空间</strong>
          <span className="ly-shell__actions">
            <span className="ly-chipbtn ly-chipbtn--solid">新建项目</span>
            <span className="ly-chipbtn">规范</span>
          </span>
        </div>
      </div>
      <div className="ly-shell__main">
        <div className="ly-shell__col">
          <div className="ly-shell__panel">
            <span className="ly-shell__paneltitle">项目列表</span>
            <span className="ly-shell__line ly-shell__line--wide" />
            <span className="ly-shell__line" />
            <span className="ly-shell__line ly-shell__line--short" />
          </div>
          <span className="ly-shell__caption">
            内容上限 1480px（图示缩放到 640）· 顶栏与主区共用基准，标题与
            Panel 内容落在同一条左缘线上
          </span>
        </div>
      </div>
    </div>
  )
}

type Breakpoint = {
  id: "cap" | "grid" | "shell" | "drawer" | "table"
  px: number
  name: string
  changes: string[]
}

const breakpoints: Breakpoint[] = [
  {
    id: "cap",
    px: 1480,
    name: "内容上限",
    changes: [
      "主区内容列止于 1480px 并居中，不再随视口继续拉伸",
      "顶栏左内距同步增加同一偏移，标题与内容左缘保持对齐",
    ],
  },
  {
    id: "grid",
    px: 1050,
    name: "栅格降列",
    changes: [
      "4 列 → 2 列、3 列 → 2 列，列行间距仍为 16px（--space-4）",
      "统计卡与看板在中等宽度下保持可读的行长与点击目标",
    ],
  },
  {
    id: "shell",
    px: 760,
    name: "外壳收起",
    changes: [
      "侧边栏隐藏，改汉堡触发的移动导航抽屉（宽 min(280px, 100vw − 24px)，内距 20px）",
      "工作区外距与圆角清零贴边；主区横内距 24 → 16、Panel 与 Stat 内距 24 → 16、栅格变 1 列",
    ],
  },
  {
    id: "drawer",
    px: 640,
    name: "浮层单列",
    changes: [
      "Drawer 侧边宽度改为 calc(100vw − 12px)，边缘圆角降为 Control 18px，内距 24 → 20px",
      "Calendar / DatePicker 双月改单月纵向堆叠，月份间距 16px（--space-4）",
    ],
  },
  {
    id: "table",
    px: 620,
    name: "表格折叠",
    changes: [
      "表格取消横向滚动容器，每行单元格上下堆叠、操作区独立成行",
      "表头变为可横滑的排序控制条，全选格固定，排序保持一触可达",
    ],
  },
]

function BpMock({ id, wide }: { id: Breakpoint["id"]; wide: boolean }) {
  if (id === "cap") {
    return (
      <div className="ly-bpmock">
        <span
          className="ly-bpmock__block"
          style={{ width: wide ? "62%" : "96%", marginInline: "auto" }}
        />
        <span className="ly-bpmock__block ly-bpmock__block--short" style={{ width: wide ? "44%" : "78%", marginInline: "auto" }} />
        <em>{wide ? "≥1480：列宽封顶并居中" : "<1480：列宽填满主区"}</em>
      </div>
    )
  }
  if (id === "grid") {
    return (
      <div className={`ly-bpmock ly-bpmock--grid${wide ? "" : " is-narrow"}`}>
        <span /><span /><span /><span />
        <em>{wide ? "≥1050：4 列" : "<1050：2 列 × 2 行"}</em>
      </div>
    )
  }
  if (id === "shell") {
    return wide ? (
      <div className="ly-bpmock ly-bpmock--shell">
        <span className="ly-bpmock__rail" />
        <span className="ly-bpmock__panel" style={{ padding: "var(--space-6)" }}>
          <i />
        </span>
        <em>≥760：侧栏 224 + Panel 内距 24</em>
      </div>
    ) : (
      <div className="ly-bpmock ly-bpmock--shell">
        <span className="ly-bpmock__panel" style={{ padding: "var(--space-4)" }}>
          <i />
        </span>
        <em>{"<760：抽屉导航 + 内距 16、贴边"}</em>
      </div>
    )
  }
  if (id === "drawer") {
    return (
      <div className="ly-bpmock ly-bpmock--drawer">
        <span
          className="ly-bpmock__sheet"
          style={{ width: wide ? "44%" : "calc(100% - 12px)" }}
        />
        <em>{wide ? "≥640：侧边抽屉定宽" : "<640：近全宽，内距 20"}</em>
      </div>
    )
  }
  return wide ? (
    <div className="ly-bpmock ly-bpmock--table">
      <span className="ly-bpmock__trow">
        <i /><i /><i /><i /><i />
      </span>
      <span className="ly-bpmock__trow">
        <i /><i /><i /><i /><i />
      </span>
      <em>≥620：横向表格，滚动容器内横滑</em>
    </div>
  ) : (
    <div className="ly-bpmock ly-bpmock--table is-folded">
      <span className="ly-bpmock__trow"><i /><i /></span>
      <span className="ly-bpmock__trow"><i /><i /></span>
      <em>{"<620：单元格堆叠，操作独立成行"}</em>
    </div>
  )
}

/* 620 and 640 sit 20px apart; share one station so the labels and dots don't collide. */
const breakpointStations: {
  ids: Breakpoint["id"][]
  px: number
  label: string
}[] = [
  { ids: ["drawer", "table"], px: 630, label: "620–640" },
  { ids: ["shell"], px: 760, label: "760" },
  { ids: ["grid"], px: 1050, label: "1050" },
  { ids: ["cap"], px: 1480, label: "1480" },
]

function ResponsivePoints() {
  const [active, setActive] = useState<Breakpoint["id"]>("shell")
  const point = breakpoints.find((item) => item.id === active) ?? breakpoints[2]
  const station =
    breakpointStations.find((item) => item.ids.includes(active)) ??
    breakpointStations[1]
  const stationPoints = station.ids.map(
    (id) => breakpoints.find((item) => item.id === id)!,
  )

  return (
    <div>
      <div className="ly-bpruler" role="group" aria-label="响应式断点">
        <span className="ly-bpruler__track" aria-hidden="true" />
        <span
          className="ly-bpruler__capzone"
          style={{ left: `${((1480 - 320) / 1280) * 100}%` }}
          aria-hidden="true"
        />
        {breakpointStations.map((item) => {
          const pressed = item.ids.includes(active)
          const itemPoints = item.ids.map(
            (id) => breakpoints.find((bp) => bp.id === id)!,
          )
          const name =
            item.ids.length > 1
              ? itemPoints.map((bp) => bp.name).join("、")
              : itemPoints[0].name
          return (
            <button
              key={item.ids.join("-")}
              type="button"
              className={`ly-bpmark${item.ids.length > 1 ? " ly-bpmark--pair" : ""}`}
              style={{ left: `${((item.px - 320) / 1280) * 100}%` }}
              aria-pressed={pressed}
              aria-label={`${item.label}px ${name}，查看结构变化`}
              onClick={() => {
                if (!pressed) setActive(item.ids[0])
              }}
            >
              <span className="ly-bpmark__dot" aria-hidden="true" />
              <span className="ly-bpmark__label">{item.label}</span>
            </button>
          )
        })}
        <span className="ly-bpruler__min" aria-hidden="true">320</span>
        <span className="ly-bpruler__max" aria-hidden="true">1600+</span>
      </div>
      <div className="ly-bpdetail">
        <div className="ly-bpdetail__head">
          {stationPoints.length > 1 ? (
            <>
              <strong>
                {station.label}px · 两个相邻尺寸点
              </strong>
              <div className="ly-bpdetail__switch">
                <div className="ly-seg" role="group" aria-label="选择尺寸点">
                  {stationPoints.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active === item.id}
                      onClick={() => setActive(item.id)}
                    >
                      {item.px} · {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <strong>
              {point.px}px · {point.name}
            </strong>
          )}
          <ul>
            {point.changes.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
        </div>
        <div className="ly-bpcompare">
          <BpMock id={point.id} wide />
          <BpMock id={point.id} wide={false} />
        </div>
      </div>
      <p className="ly-note">
        断点只在<strong>结构</strong>变化时设置（降列、收起外壳、浮层单列、表格
        折叠）；内距与圆角等数值变化跟随断点取既有 token，不为每个断点发明新
        数值。620 与 640 相距 20px，尺上合并为一站，卡内可切换查看。480（Toast/
        Command）、420（Timeline）、380（SegmentedControl）、360（OTP）
        为组件级微调点，详见规范文档 §4.4。
      </p>
    </div>
  )
}

export function LayoutChainSpec() {
  return (
    <SpecRoot name="layout">
      <SpecSubhead
        label="嵌套链路"
        hint="间距一层负责 · 切换错误模式看左缘如何错位"
      />
      <ChainDemo />
    </SpecRoot>
  )
}

export function LayoutRadiusSpec() {
  return (
    <SpecRoot name="layout">
      <SpecSubhead
        label="圆角分工"
        hint="贴边按同心递减 · 浮动保留自身 token"
      />
      <RadiusJobs />
    </SpecRoot>
  )
}

export function LayoutSurfaceSpec() {
  return (
    <SpecRoot name="layout">
      <SpecSubhead
        label="表面层级"
        hint="画布 → 基础表面 → 抬升表面 → 次级填充，逐级变化"
      />
      <SurfaceDepth />
    </SpecRoot>
  )
}

export function LayoutShellSpec() {
  return (
    <SpecRoot name="layout">
      <SpecSubhead
        label="外壳对齐"
        hint="工作区、顶栏与主区共用一条左缘基准"
      />
      <ShellAlign />
    </SpecRoot>
  )
}

export function LayoutResponsiveSpec() {
  return (
    <SpecRoot name="layout">
      <SpecSubhead
        label="响应式尺寸点"
        hint="点击断点查看两侧的结构变化"
      />
      <ResponsivePoints />
    </SpecRoot>
  )
}

export default function LayoutSpec() {
  return (
    <>
      <LayoutChainSpec />
      <LayoutRadiusSpec />
      <LayoutSurfaceSpec />
      <LayoutShellSpec />
      <LayoutResponsiveSpec />
    </>
  )
}
