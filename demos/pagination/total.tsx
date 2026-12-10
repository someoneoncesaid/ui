import { useState } from "react"
import { Pagination } from "@oncesaid/ui"
import { useLog } from "../log"

const total = 95

export default function Demo() {
  const log = useLog()
  const [page, setPage] = useState(2)
  const [pageSize, setPageSize] = useState(20)

  return (
    <div data-slot="stack">
      <div data-slot="row">
        <p>
          Showing {(page - 1) * pageSize + 1}–
          {Math.min(page * pageSize, total)} of {total}
        </p>
        <label data-slot="label">
          Rows per page
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value))
              setPage(1)
              log(`${event.target.value} rows per page`)
            }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>
      <Pagination
        aria-label="Pagination"
        total={total}
        pageSize={pageSize}
        page={page}
        onPageChange={(next) => {
          setPage(next)
          log(`Page ${next}`)
        }}
      />
    </div>
  )
}
