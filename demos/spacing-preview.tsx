import { useState } from "react"
import { SpecSubhead } from "./spec-kit"
import "./spacing-preview.css"

const layouts = [
  { id: "desktop", label: "桌面", range: ">1050px", columns: 4 },
  { id: "tablet", label: "中屏", range: "761–1050px", columns: 2 },
  { id: "mobile", label: "窄屏", range: "≤760px", columns: 1 },
] as const

const cards = ["全部项目", "进行中", "待审核", "已归档"]

function SpacingPreview() {
  const [layout, setLayout] = useState<(typeof layouts)[number]>(layouts[0])
  const [ruler, setRuler] = useState("main")
  const isMobile = layout.id === "mobile"
  const measurements = [
    {
      id: "workspace",
      label: "工作区外距",
      value: isMobile ? "0px" : "12px",
      token: isMobile ? "贴边" : "--space-3",
    },
    {
      id: "main",
      label: "主区内距",
      value: isMobile ? "16px" : "24px",
      token: isMobile ? "--space-4" : "--space-6",
    },
    { id: "section", label: "模块间距", value: "24px", token: "--space-6" },
    { id: "grid", label: "栅格间距", value: "16px", token: "--space-4" },
  ]

  return (
    <div className="spacing-preview">
      <SpecSubhead
        label="工作区间距"
        hint="切换尺寸查看列数与内距，点选间距查看它在布局中的位置"
      />
      <div className="spacing-preview__toolbar">
        <div className="sp-dir-tabs" role="group" aria-label="预览尺寸">
          {layouts.map((option) => (
            <button
              key={option.id}
              type="button"
              className="sp-dir-tab"
              aria-pressed={layout === option}
              onClick={() => setLayout(option)}
            >
              {option.label} <span>{option.range}</span>
            </button>
          ))}
        </div>
        <span aria-live="polite">{layout.columns} 列</span>
      </div>

      <div
        className="spacing-preview__canvas"
        data-layout={layout.id}
        data-ruler={ruler}
        aria-hidden="true"
      >
        <div className="spacing-preview__workspace">
          <div className="spacing-preview__content">
            <div className="spacing-preview__header">
              <strong>项目概览</strong>
              <span>工作区 / 项目</span>
            </div>
            <div className="spacing-preview__section-gap" />
            <div className="spacing-preview__grid">
              {cards.map((label) => (
                <div key={label} className="spacing-preview__card">
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className="spacing-preview__measurements"
        role="group"
        aria-label="间距标注"
      >
        {measurements.map(({ id, label, value, token }) => (
          <button
            key={id}
            type="button"
            aria-pressed={ruler === id}
            onClick={() => setRuler(id)}
          >
            <span>{label}</span>
            <strong>{value}</strong>
            <code>{token}</code>
          </button>
        ))}
      </div>
    </div>
  )
}

export { SpacingPreview }
