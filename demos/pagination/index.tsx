import { Pagination } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <Pagination
      pageCount={10}
      onPageChange={(page, details) => log(`Page ${page} (${details.reason})`)}
    />
  )
}
