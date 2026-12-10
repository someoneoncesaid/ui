import {
  Checkbox,
  Field,
  FieldDescription,
  FieldLabel,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Field>
      <Checkbox />
      <div data-slot="stack">
        <FieldLabel>Accept terms and conditions</FieldLabel>
        <FieldDescription>
          By clicking this checkbox, you agree to the terms and conditions.
        </FieldDescription>
      </div>
    </Field>
  )
}
