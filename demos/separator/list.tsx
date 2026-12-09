import { Fragment } from "react"
import { Separator } from "@oncesaid/ui"

const details = [
  { label: "套餐", value: "专业版" },
  { label: "席位", value: "10 个中的 8 个" },
  { label: "续费日期", value: "2026 年 12 月 1 日" },
]

export default function Demo() {
  return (
    <div data-slot="stack">
      {details.map((detail, index) => (
        <Fragment key={detail.label}>
          {index > 0 ? <Separator /> : null}
          <dl>
            <dt>{detail.label}</dt>
            <dd>{detail.value}</dd>
          </dl>
        </Fragment>
      ))}
    </div>
  )
}
