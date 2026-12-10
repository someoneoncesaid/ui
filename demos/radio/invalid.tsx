import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Radio,
  RadioGroup,
  RadioIndicator,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

const channels = [
  { value: "email", label: "Email only" },
  { value: "sms", label: "SMS only" },
  { value: "both", label: "Email and SMS" },
]

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        log(`Saved updates=${new FormData(event.currentTarget).get("updates")}`)
      }}
    >
      <Field>
        <FieldLabel>Order updates</FieldLabel>
        <FieldDescription>
          Choose how we tell you about your orders.
        </FieldDescription>
        <RadioGroup name="updates" required>
          {channels.map((channel) => (
            <label data-slot="label" key={channel.value}>
              <Radio value={channel.value}>
                <RadioIndicator />
              </Radio>
              {channel.label}
            </label>
          ))}
        </RadioGroup>
        <FieldError>Choose how to get order updates.</FieldError>
      </Field>
      <div data-slot="row">
        <ThemeButton type="submit">Save</ThemeButton>
      </div>
    </form>
  )
}
