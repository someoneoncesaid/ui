import { DemoFrame } from "./demo-frame"
import { Input } from "oncesaid-ui"
import { useLog } from "./log"

function Example() {
  const log = useLog()

  return (
    <Input
      label="Website"
      prefix="https://"
      placeholder="example.com"
      defaultValue="hollisgrant.com"
      description="Shown on your public profile."
      clearable
      onValueChange={(value, details) =>
        log(`${value ? `“${value}”` : "Empty"} (${details.reason})`)
      }
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="input">
      <Example />
    </DemoFrame>
  )
}
