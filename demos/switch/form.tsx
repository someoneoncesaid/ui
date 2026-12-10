import {
  FieldLegend,
  FieldSet,
  Switch,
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
        const entries = [...new FormData(event.currentTarget)].map(
          ([name, value]) => `${name}=${value}`
        )
        log(
          entries.length
            ? `Submitted ${entries.join("&")}`
            : "Submitted nothing"
        )
      }}
    >
      <FieldSet>
        <FieldLegend>Email notifications</FieldLegend>
        <Switch label="Product updates" name="updates" />
        <Switch label="Security alerts" name="security" defaultChecked />
        <Switch
          label="Weekly digest"
          name="digest"
          value="weekly"
          defaultChecked
        />
      </FieldSet>
      <div data-slot="row">
        <ThemeButton type="submit">Save</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          Reset
        </ThemeButton>
      </div>
    </form>
  )
}
