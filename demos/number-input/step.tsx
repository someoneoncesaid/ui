import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberInput,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Opacity</FieldLabel>
      <NumberInput min={0} max={100} step={10} defaultValue={40} />
      <FieldDescription>Steps of 10.</FieldDescription>
    </Field>
  )
}
