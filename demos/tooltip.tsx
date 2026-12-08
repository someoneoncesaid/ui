import { Tooltip } from "@oncesaid/ui"
import { BookmarkIcon } from "lucide-react"

export default function Demo() {
  return (
    <Tooltip
      delay={250}
      label="Add to library"
      trigger={<BookmarkIcon aria-hidden="true" />}
      content="Add to library"
    />
  )
}
