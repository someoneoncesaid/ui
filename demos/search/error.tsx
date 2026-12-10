import { Search, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        log(`Searching for “${data.get("query")}”`)
      }}
    >
      <Search
        label="Search projects"
        name="query"
        defaultValue="xyz"
        pattern=".{4,}"
        error="Search must be at least 4 characters."
      />
      <div data-slot="row">
        <ThemeButton type="submit">Search</ThemeButton>
      </div>
    </form>
  )
}
