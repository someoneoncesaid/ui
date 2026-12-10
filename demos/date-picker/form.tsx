import {
  DatePicker,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        log(`Submitted due=${new FormData(event.currentTarget).get("due")}`)
      }}
    >
      <Field name="due">
        <FieldLabel>Due date</FieldLabel>
        <DatePicker required defaultMonth="2026-10" fixedWeeks />
        <FieldDescription>When the invoice is due.</FieldDescription>
        <FieldError match="valueMissing">Choose a due date.</FieldError>
      </Field>
      <div data-slot="row">
        <ThemeButton type="submit">Submit</ThemeButton>
      </div>
    </form>
  )
}
