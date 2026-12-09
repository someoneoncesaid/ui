import {
  TokenInput,
  ThemeButton,
  type TokenInputValue,
} from "@oncesaid/ui"
import { useLog } from "../log"

const files = [
  { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
  { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
  { value: "README.md", label: "README.md" },
]

const draft: TokenInputValue = [
  "Explain ",
  { type: "file", value: "src/routes.ts", label: "routes.ts" },
  " in two sentences.",
]

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        log(`Submitted prompt=${new FormData(event.currentTarget).get("prompt")}`)
      }}
    >
      <TokenInput
        label="Prompt"
        name="prompt"
        required
        defaultValue={draft}
        triggers={[{ char: "@", type: "file", items: files }]}
      />
      <div data-slot="row">
        <ThemeButton type="submit">Send</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          Reset
        </ThemeButton>
      </div>
    </form>
  )
}
