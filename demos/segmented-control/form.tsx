import {
  Field,
  FieldDescription,
  FieldLabel,
  SegmentedControl,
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
        const data = new FormData(event.currentTarget)
        log(`Saved theme=${data.get("theme")}, density=${data.get("density")}`)
      }}
    >
      <Field>
        <FieldLabel>Theme</FieldLabel>
        <SegmentedControl
          name="theme"
          required
          defaultValue="system"
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ]}
        />
        <FieldDescription>
          System follows your device's setting.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Density</FieldLabel>
        <SegmentedControl
          name="density"
          defaultValue="comfortable"
          options={[
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfortable" },
          ]}
        />
      </Field>
      <div data-slot="row">
        <ThemeButton type="submit">Save</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          Reset
        </ThemeButton>
      </div>
    </form>
  )
}
