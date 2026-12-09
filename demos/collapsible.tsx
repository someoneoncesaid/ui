import { useState } from "react"
import { Collapsible, CollapsibleSummary } from "@oncesaid/ui"
import { ChevronDownIcon } from "lucide-react"

const items = [
  { name: "Linen shirt", price: "$48.00" },
  { name: "Canvas tote", price: "$18.00" },
  { name: "Wool socks", price: "$18.00" }
]

export default function Demo() {
  const [open, setOpen] = useState(false)
  return (
    <div data-slot="collapsible-width-track">
      <Collapsible
        data-variant="card"
        onOpenChange={setOpen}
        trigger={
          <>
            <span data-slot="stack">
              <span>Order #4189</span>
              <CollapsibleSummary>
                {open ? "3 items, $84.00 total" : "3 items, $84.00"}
              </CollapsibleSummary>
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
        <a href="#receipt">View receipt</a>
      </Collapsible>
    </div>
  )
}
