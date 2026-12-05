import { DemoFrame } from "./demo-frame"
import { Textarea } from "oncesaid-ui"

function Example() {
  return <Textarea label="Message" placeholder="Type your message here…" />
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="textarea">
      <Example />
    </DemoFrame>
  )
}
