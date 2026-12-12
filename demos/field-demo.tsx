import React, { useState } from "react"
import { ArrowRight } from "lucide-react"
import { ThemeCard } from "../docs-site/components/theme-card"
import "./styles"
import "./field-demo.css"

/* Field-tone composition sample: a thin-type instrument screen in generic
   workspace data — huge light numerals, a black dot-matrix display with a
   fixed four-cell encoder strip, knob-gauge spec rows, and square keys.
   Colour appears only as dots/LEDs and on the one signal key. */

const runs = [3, 5, 4, 7, 9, 6, 11, 8, 12, 7, 9, 5, 10, 6]
const peakIndex = runs.indexOf(Math.max(...runs))
const maxRows = Math.max(...runs)

const encoders = [
  { color: "var(--tile-encoder-blue)", label: "queue", value: "03" },
  { color: "var(--tile-encoder-green)", label: "cache", value: "96%" },
  { color: "var(--tile-screen-ink)", label: "median", value: "42s" },
  { color: "var(--tile-signal)", label: "peak", value: `0${peakIndex + 1}` },
]

const checks = [
  { index: "01", name: "构建 build", note: "最近一次 · 42 秒", value: "42s", angle: -35 },
  { index: "02", name: "测试 test", note: "312 项 · 全部通过", value: "3m12s", angle: 40 },
  { index: "03", name: "部署 deploy", note: "等待本次检查完成", value: "wait", angle: -110 },
]

function KnobGauge({ angle }: { angle: number }) {
  return (
    <svg
      className="field-knob"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--tile-border-strong)" strokeWidth="1" />
      <line
        x1="12"
        y1="12"
        x2="12"
        y2="5.5"
        stroke="var(--tile-ink)"
        strokeWidth="1.5"
        transform={`rotate(${angle} 12 12)`}
      />
      <circle cx="12" cy="12" r="1" fill="var(--tile-ink)" />
    </svg>
  )
}

export default function FieldDemo() {
  const [running, setRunning] = useState(false)

  return (
    <ThemeCard tone="field" appearance="light" className="field-demo" data-example="theme/field">
      <header className="field-head">
        <span className="field-model">SY–1 console</span>
        <span className="field-head__meta">build 2481</span>
      </header>

      <div className="field-hero">
        <span className="field-hero__number">
          98.2<span className="field-hero__unit">%</span>
        </span>
        <span className="field-hero__side">
          <span>通过率</span>
          <span className="field-hero__side-en">pass rate</span>
        </span>
      </div>
      <p className="field-note">
        <span className="field-index">((01))</span> 最近 14 次运行，1 次失败。
      </p>

      <section className="field-screen" aria-label="最近运行屏幕">
        <div className="field-screen__top">
          <span>
            <span
              className="field-screen__led"
              data-on={running || undefined}
              aria-hidden="true"
            />
            {running ? "running" : "ready"}
          </span>
          <span>2481 ok</span>
        </div>
        <div className="field-dots" aria-hidden="true">
          {runs.map((height, column) => (
            <span className="field-dots__col" key={column}>
              {Array.from({ length: maxRows }, (_, row) => (
                <span
                  key={row}
                  className="field-dots__dot"
                  data-lit={row < height || undefined}
                  data-peak={column === peakIndex && row < height || undefined}
                />
              ))}
            </span>
          ))}
        </div>
        <div className="field-encoders">
          {encoders.map((encoder) => (
            <span className="field-encoder" key={encoder.label}>
              <span
                className="field-encoder__dot"
                style={{ background: encoder.color }}
                aria-hidden="true"
              />
              <span className="field-encoder__label">{encoder.label}</span>
              <span className="field-encoder__value">{encoder.value}</span>
            </span>
          ))}
        </div>
      </section>

      <div className="field-section-head">
        <span>
          <span className="field-index">((02))</span> 检查项
        </span>
        <span className="field-section-head__meta">3 项</span>
      </div>
      <ul className="field-specs">
        {checks.map((check) => (
          <li className="field-spec" key={check.index}>
            <span className="field-spec__main">
              <span className="field-spec__meta">
                <span className="field-index">(({check.index}))</span>
                <span>{check.note}</span>
              </span>
              <span className="field-spec__name">{check.name}</span>
            </span>
            <span className="field-spec__read">
              <KnobGauge angle={check.angle} />
              <span className="field-spec__value">{check.value}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="field-keybar">
        <button
          type="button"
          className="field-key"
          aria-pressed={running}
          onClick={() => setRunning((value) => !value)}
        >
          <span className="field-key__label">运行检查</span>
          <span className="field-key__sub">run checks</span>
        </button>
        <button
          type="button"
          className="field-key field-key--signal"
          aria-label="运行检查"
          aria-pressed={running}
          onClick={() => setRunning((value) => !value)}
        >
          <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </ThemeCard>
  )
}
