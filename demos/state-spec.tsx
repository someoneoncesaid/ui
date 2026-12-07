import type { CSSProperties } from "react"
import { Check, Minus } from "lucide-react"
import { SpecRoot, SpecSubhead } from "./spec-kit"

const inputStates = [
  { key: "default", label: "默认", hint: "1px 描边" },
  { key: "hover", label: "悬停", hint: "描边加深" },
  { key: "focus", label: "焦点", hint: "3px 焦点环" },
  { key: "error", label: "错误", hint: "危险色描边" },
] as const

const checkStates = [
  { key: "off", label: "未选" },
  { key: "on", label: "选中" },
  { key: "mixed", label: "混合" },
  { key: "readonly", label: "只读" },
  { key: "disabled", label: "禁用" },
] as const

const pressSizes = [
  { label: "图标按钮", width: 46, scale: 96, content: "→" },
  { label: "普通按钮", width: 132, scale: 97, content: "保存更改" },
  { label: "宽按钮", width: 220, scale: 98.5, content: "发布到生产环境" },
]

function InputStates() {
  return (
    <div className="ss-states">
      {inputStates.map((state) => (
        <div className="ss-state" key={state.key}>
          <div className="ss-state__head">
            <strong>{state.label}</strong>
            <span>{state.hint}</span>
          </div>
          <div className="ss-input" data-state={state.key}>
            <span className="ss-input__text">
              设计系统
              {state.key === "focus" ? (
                <span className="ss-input__caret" aria-hidden="true" />
              ) : null}
            </span>
            <span className="ss-input__glyph" aria-hidden="true">
              {state.key === "error" ? "!" : "Aa"}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function PressDemo() {
  return (
    <div className="ss-press">
      <div className="ss-press__grid">
        {pressSizes.map((item) => (
          <div className="ss-press__item" key={item.label}>
            <button
              type="button"
              data-slot="ss-press"
              className="ss-press__button"
              aria-label={`${item.label}按压示意`}
              style={{
                width: item.width,
                "--press-scale": item.scale / 100,
              } as CSSProperties}
            >
              {item.content}
            </button>
            <span className="ss-press__meta">
              {item.label}
              <em>{item.scale}%</em>
            </span>
          </div>
        ))}
      </div>
      <p className="ss-note">
        按住按钮体验按实际宽度缩放：按钮越宽，缩放幅度越小；锚定浮层的触发器保持位置稳定。
      </p>
    </div>
  )
}

function SelectionStates() {
  return (
    <div className="ss-selection">
      <div className="ss-selection__group">
        <SpecSubhead label="Checkbox" hint="18px 方框 · 5px 圆角" />
        <div className="ss-checks">
          {checkStates.map((state) => (
            <span className="ss-check-item" key={state.key}>
              <span className="ss-check" data-state={state.key}>
                {state.key === "on" || state.key === "readonly" ? (
                  <Check size={12} aria-hidden="true" />
                ) : null}
                {state.key === "mixed" ? (
                  <Minus size={12} aria-hidden="true" />
                ) : null}
                {state.key === "disabled" ? (
                  <Check size={12} aria-hidden="true" />
                ) : null}
              </span>
              <span className="ss-check-label">{state.label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="ss-selection__group">
        <SpecSubhead label="Switch" hint="胶囊轨道 · 独立角色色" />
        <div className="ss-switches">
          <span className="ss-switch-item">
            <span className="ss-switch" data-on="true">
              <span aria-hidden="true" />
            </span>
            <span>选中</span>
          </span>
          <span className="ss-switch-item">
            <span className="ss-switch">
              <span aria-hidden="true" />
            </span>
            <span>默认</span>
          </span>
          <span className="ss-switch-item">
            <span className="ss-switch" data-on="true" dir="rtl">
              <span aria-hidden="true" />
            </span>
            <span>RTL</span>
          </span>
        </div>
      </div>

      <div className="ss-selection__group">
        <SpecSubhead label="键盘焦点" hint=":focus-visible 保留" />
        <button type="button" className="ss-focus-sample" data-slot="ss-focus-sample">
          Tab 聚焦
        </button>
        <p className="ss-note">按 Tab 键查看 3px 强调色焦点环。</p>
      </div>
    </div>
  )
}

export default function StateSpec() {
  return (
    <SpecRoot name="state">
      <SpecSubhead
        label="输入框状态"
        hint="1px 描边 + 边框颜色反馈；焦点环 3px 强调色混合"
      />
      <InputStates />

      <SpecSubhead
        label="按钮按压"
        hint="按压 100ms 内完成 · 松手由弹簧回弹"
      />
      <PressDemo />

      <SpecSubhead
        label="选择控件"
        hint="覆盖选中、混合、只读、禁用与 RTL"
      />
      <SelectionStates />
    </SpecRoot>
  )
}
