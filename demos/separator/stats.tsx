import { Fragment } from "react"
import { Separator } from "@oncesaid/ui"

const stats = [
  { value: "24", label: "项目" },
  { value: "1,280", label: "关注者" },
  { value: "312", label: "正在关注" },
]

export default function Demo() {
  return (
    <div data-slot="row">
      {stats.map((stat, index) => (
        <Fragment key={stat.label}>
          {index > 0 ? <Separator orientation="vertical" /> : null}
          <div data-slot="stack">
            <span>{stat.value}</span>
            <span data-slot="hint">{stat.label}</span>
          </div>
        </Fragment>
      ))}
    </div>
  )
}
