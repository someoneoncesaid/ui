import { Combobox, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

const countries = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "jp", label: "Japan" },
  { value: "es", label: "Spain" },
]

const countryLabel = (value: string) =>
  countries.find((country) => country.value === value)?.label ?? value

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
        log(`Submitted ${entries.join("&")}`)
      }}
    >
      <Combobox
        label="Country"
        name="country"
        required
        itemToLabel={countryLabel}
        items={countries}
        placeholder="Search countries…"
      />
      <div data-slot="row">
        <ThemeButton type="submit">Save</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          Reset
        </ThemeButton>
      </div>
    </form>
  )
}
