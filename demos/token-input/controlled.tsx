import { useState } from "react"
import {
  TokenInput,
  toText,
  type TokenInputValue,
} from "@oncesaid/ui"
import { useLog } from "../log"

const files = [
  { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
  { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
  { value: "src/styles.css", label: "styles.css", keywords: ["src"] },
  { value: "README.md", label: "README.md" },
  { value: "package.json", label: "package.json" },
]

const draft: TokenInputValue = [
  "Explain ",
  { type: "file", value: "src/routes.ts", label: "routes.ts" },
  " in two sentences.",
]

export default function Demo() {
  const log = useLog()
  const [value, setValue] = useState<TokenInputValue>(draft)

  return (
    <TokenInput
      label="Prompt"
      value={value}
      onValueChange={(next, details) => {
        setValue(next)
        const removed = details.removed.map((token) => token.label).join(", ")
        log(
          `${toText(next)} (${details.reason}${removed ? `, removed ${removed}` : ""})`
        )
      }}
      triggers={[{ char: "@", type: "file", items: files }]}
    />
  )
}
