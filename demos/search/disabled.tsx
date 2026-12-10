import { Search } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Search
      label="Search projects"
      description="Search is unavailable while projects sync."
      defaultValue="design tokens"
      disabled
    />
  )
}
