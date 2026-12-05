"use client"

import { DemoFrame } from "./demo-frame"
import { Avatar } from "oncesaid-ui"

const person = {
  name: "shadcn",
  src: "https://github.com/shadcn.png",
}

function Example() {
  return (
    <div data-slot="row">
      <Avatar src={person.src} alt={person.name} fallback="CN" />
    </div>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="avatar">
      <Example />
    </DemoFrame>
  )
}
