"use client"

import { DemoFrame } from "./demo-frame"
import { Pagination } from "oncesaid-ui"
import { useLog } from "./log"

function Example() {
  const log = useLog()

  return (
    <Pagination
      pageCount={10}
      onPageChange={(page, details) => log(`Page ${page} (${details.reason})`)}
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="pagination">
      <Example />
    </DemoFrame>
  )
}
