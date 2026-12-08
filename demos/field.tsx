import {
  Field,
  FieldDescription,
  FieldLabel,
  Input,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <Field>
        <FieldLabel>Username</FieldLabel>
        <Input name="username" placeholder="hollis" autoComplete="username" />
        <FieldDescription>
          Choose a unique username for your account.
        </FieldDescription>
      </Field>
    </div>
  )
}
