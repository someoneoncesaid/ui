import { useState } from "react"
import { TokenInput, type TokenInputValue } from "@oncesaid/ui"
import { useLog } from "../log"

const draft: TokenInputValue = [
  { type: "tag", value: "设计系统", label: "设计系统" },
  " ",
  { type: "tag", value: "组件库", label: "组件库" },
  " ",
]

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState<TokenInputValue>(draft)

  return (
    <TokenInput
      label="标签"
      placeholder="输入标签，按逗号或回车添加…"
      value={value}
      onValueChange={(next, details) => {
        setValue(next)
        log(next.map((segment) => (typeof segment === "string" ? segment : segment.label)).join(" | "))
      }}
      tokenize={{
        separators: ",，、#\n",
        type: "tag",
        unique: true,
      }}
    />
  )
}
