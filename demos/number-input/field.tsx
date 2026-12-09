import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberInput,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Tickets</FieldLabel>
      <NumberInput defaultValue={2} min={1} />
      <FieldDescription>
        Each ticket admits one person to the workshop.
      </FieldDescription>
    </Field>
  )
}
