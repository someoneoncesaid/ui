import { Search } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Search
      label="Search projects"
      placeholder="Search projects and docs…"
      defaultValue="design tokens"
      clearable={false}
    />
  )
}
