import { Search } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <Search
      label="Search projects"
      placeholder="Search projects and docs…"
      description="Results update as you type."
      onValueChange={(value, details) =>
        log(`${value ? `“${value}”` : "Empty"} (${details.reason})`)
      }
    />
  )
}
