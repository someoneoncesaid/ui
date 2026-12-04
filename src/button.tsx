import { DemoFrame } from "./demo-frame"
import { Button } from "@ui-sdk/react/button"
import { useLog } from "./log"

function Example() {
  const log = useLog()

  return <Button onClick={() => log("Pressed")}>Button</Button>
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="button">
      <Example />
    </DemoFrame>
  )
}
