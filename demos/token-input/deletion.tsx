import { useState } from "react"
import {
  Select,
  TokenInput,
  type TokenDeletion,
  type TokenInputValue,
} from "@oncesaid/ui"

const modes = [
  { value: "whole", label: "Whole token" },
  { value: "select", label: "Select token" },
  { value: "revert", label: "Revert to text" },
]

const files = [
  { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
  { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
  { value: "README.md", label: "README.md" },
]

const draft: TokenInputValue = [
  "Explain ",
  {
    type: "file",
    value: "src/routes.ts",
    label: "routes.ts",
    data: { trigger: "@" },
  },
  " in two sentences.",
]

export default function Demo() {
  const [deletion, setDeletion] = useState<TokenDeletion>("whole")

  return (
    <div data-slot="stack">
      <Select
        label="Backspace"
        options={modes}
        value={deletion}
        onValueChange={(next) => next && setDeletion(next as TokenDeletion)}
      />
      <TokenInput
        label="Prompt"
        tokenDeletion={deletion}
        defaultValue={draft}
        triggers={[{ char: "@", type: "file", items: files }]}
      />
    </div>
  )
}
