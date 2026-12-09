import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberInput,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Quantity</FieldLabel>
      <NumberInput min={1} max={10} defaultValue={5} />
      <FieldDescription>Choose between 1 and 10.</FieldDescription>
    </Field>
  )
}
