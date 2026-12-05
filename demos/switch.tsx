import { DemoFrame } from "./demo-frame"
import { Switch } from "oncesaid-ui"

function Example() {
  return <Switch label="Airplane mode" />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="switch">
      <Example />
    </DemoFrame>
  )
}
