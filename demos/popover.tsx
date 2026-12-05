import { DemoFrame } from "./demo-frame"
import { Input, Popover, PopoverClose } from "oncesaid-ui"

function Example() {
  return (
    <Popover
      trigger="Share"
      title="Share this document"
      description="Anyone with the link can view it."
      footer={
        <>
          <PopoverClose>Cancel</PopoverClose>
          <PopoverClose data-variant="solid">Copy Link</PopoverClose>
        </>
      }
    >
      <Input label="Link" readOnly defaultValue="acme.app/d/q3-roadmap" />
    </Popover>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="popover">
      <Example />
    </DemoFrame>
  )
}
