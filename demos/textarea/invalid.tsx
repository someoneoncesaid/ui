import {
  Field,
  FieldError,
  FieldLabel,
  Textarea,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Field invalid>
      <FieldLabel>Review</FieldLabel>
      <Textarea defaultValue="Great." />
      <FieldError match>Write at least 20 characters.</FieldError>
    </Field>
  )
}
