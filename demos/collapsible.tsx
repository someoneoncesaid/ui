"use client"

import { DemoFrame } from "./demo-frame"
import { Collapsible } from "oncesaid-ui"
import { ChevronDownIcon } from "lucide-react"

const items = [
  { name: "Linen shirt", price: "$48.00" },
  { name: "Canvas tote", price: "$18.00" },
  { name: "Wool socks", price: "$18.00" },
]

function Example() {
  return (
    <Collapsible
      data-variant="card"
      trigger={
        <>
          <span data-slot="stack">
            <span>Order #4189</span>
            <span data-slot="hint">3 items, $84.00</span>
          </span>
          <ChevronDownIcon />
        </>
      }
    >
      {items.map((item) => (
        <div data-slot="row" key={item.name}>
          <span>{item.name}</span>
          <span>{item.price}</span>
        </div>
      ))}
    </Collapsible>
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="collapsible">
      <Example />
    </DemoFrame>
  )
}
