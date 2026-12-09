import { Select, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

const countries = [
  { value: "au", label: "Australia" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "jp", label: "Japan" },
]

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
      <Select
        label="Country"
        name="country"
        required
        placeholder="Select a country"
        options={countries}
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
