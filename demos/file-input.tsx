import { DemoFrame } from "./demo-frame"
import { FileInput } from "oncesaid-ui"

function Example() {
  return (
    <FileInput
      multiple
      label="Upload files"
      dropLabel="Drag and drop files here"
      triggerLabel="Browse Files"
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="file-input">
      <Example />
    </DemoFrame>
  )
}
