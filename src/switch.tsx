import { DemoFrame } from "./demo-frame"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"

function Example() {
  return (
    <label data-slot="label">
      <Switch>
        <SwitchThumb />
      </Switch>
      Airplane mode
    </label>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="switch">
      <Example />
    </DemoFrame>
  )
}
