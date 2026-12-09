import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@oncesaid/ui"
import { Check, ChevronDown } from "lucide-react"

const methods = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" },
]

export default function Demo() {
  return (
    <Field invalid name="shipping">
      <FieldLabel>Shipping method</FieldLabel>
      <Select required placeholder="Select a shipping method">
        <SelectTrigger>
          <SelectValue />
          <ChevronDown aria-hidden="true" />
        </SelectTrigger>
        <SelectContent>
          {methods.map((method) => (
            <SelectItem key={method.value} value={method.value}>
              {method.label}
              <SelectItemIndicator>
                <Check aria-hidden="true" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>
        Express arrives in two business days.
      </FieldDescription>
      <FieldError>Choose a shipping method.</FieldError>
    </Field>
  )
}
