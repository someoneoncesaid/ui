import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Field,
  FieldLabel,
  Textarea,
} from "@oncesaid/ui"
import { ChevronDown } from "lucide-react"

export default function Demo() {
  return (
    <Collapsible data-variant="card">
      <CollapsibleTrigger>
        <span data-slot="stack">
          <span>Add a delivery note</span>
          <span data-slot="hint">Optional, for the courier</span>
        </span>
        <ChevronDown aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsiblePanel keepMounted>
        <Field>
          <FieldLabel>Delivery note</FieldLabel>
          <Textarea placeholder="Leave it with the front desk…" />
        </Field>
      </CollapsiblePanel>
    </Collapsible>
  )
}
