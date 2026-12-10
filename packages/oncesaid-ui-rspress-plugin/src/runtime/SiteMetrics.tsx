import { usePage } from "@rspress/core/runtime"
import { useEffect, useState } from "react"
import type { SiteMetricStat } from "../types.js"

const DEFAULT_STATS: SiteMetricStat[] = [
  { index: 6, label: "累计浏览" },
  { index: 2, label: "今日浏览" },
  { index: 0, label: "最近活跃", live: true },
]

type SiteMetricsProps = {
  /** 51.LA data widget (quote.js) URL the numbers are read from. */
  widget?: string
  stats?: SiteMetricStat[]
}

function formatValue(raw: string): string {
  const count = Number(raw.replace(/,/g, ""))
  return raw && Number.isFinite(count)
    ? count.toLocaleString("en-US")
    : raw || "—"
}

/**
 * 页脚访问统计：直接读取 51.LA 官方数据挂件 quote.js 里的数字，自行渲染。
 * 数据拉取失败（挂件未开启、被广告拦截等）时不渲染空壳；组件是全局组件，
 * 跨 SPA 路由保持挂载，只拉一次。blank 页面（独立预览等内部页）不展示。
 */
export default function SiteMetrics({
  widget,
  stats = DEFAULT_STATS,
}: SiteMetricsProps) {
  const { page } = usePage()
  const pageType = page?.pageType
  const [values, setValues] = useState<Map<number, string> | null>(null)

  useEffect(() => {
    if (!widget) return
    let active = true

    fetch(widget, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.text()
      })
      .then((text) => {
        const pairs = [
          ...text.matchAll(/<p><span>(\d+)<\/span><span>([^<]*)<\/span><\/p>/g),
        ]
        const data = new Map(
          pairs.map((match) => [Number(match[1]), match[2].trim()])
        )
        if (!stats.every((stat) => data.has(stat.index))) {
          throw new Error("51.LA 数据格式不匹配")
        }
        if (active) setValues(data)
      })
      .catch((error) => {
        if (active) console.warn("51.LA 访问统计加载失败：", error)
      })

    return () => {
      active = false
    }
    // stats 是构建期传入的常量，只依赖 widget 即可。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widget])

  if (pageType === "blank" || !widget || !values) return null

  return (
    <section
      className="rp-site-metrics"
      data-page-type={pageType}
      aria-label="访问统计"
    >
      <div className="rp-site-metrics__container">
        <dl className="rp-site-metrics__list">
        {stats.map((stat) => {
          const raw = values.get(stat.index) ?? ""
          const isActive =
            Boolean(stat.live) && Number(raw.replace(/,/g, "")) > 0
          return (
            <div
              key={stat.index}
              className={
                isActive
                  ? "rp-site-metrics__item rp-site-metrics__item--active"
                  : "rp-site-metrics__item"
              }
            >
              <dt className="rp-site-metrics__label">
                {stat.live && (
                  <span className="rp-site-metrics__dot" aria-hidden="true" />
                )}
                {stat.label}
              </dt>
              <dd className="rp-site-metrics__value">{formatValue(raw)}</dd>
            </div>
          )
        })}
        </dl>
      </div>
    </section>
  )
}
