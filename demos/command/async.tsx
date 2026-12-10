import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandStatus,
  useAsyncOptions,
} from "@oncesaid/ui"

const issues = [
  "Fix login redirect",
  "Dark mode flicker",
  "Add billing page",
  "Search is slow",
  "Update dependencies",
  "Crash on upload",
  "Export to CSV",
  "Keyboard shortcuts help",
]

function searchIssues(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<{ value: string; label: string }[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase()
      resolve(
        issues
          .filter((issue) => issue.toLowerCase().includes(needle))
          .map((issue) => ({
            value: issue.toLowerCase().replaceAll(" ", "-"),
            label: issue,
          }))
      )
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

export default function Demo() {
  const results = useAsyncOptions(searchIssues, {
    debounce: 250,
    immediate: true,
  })

  return (
    <Command
      filter={false}
      status={results.status}
      onQueryChange={(query) => results.setQuery(query)}
      onLoadMore={results.loadMore}
    >
      <CommandInput aria-label="Search issues" placeholder="Search issues…" />
      <CommandStatus>
        {(state) =>
          state.loading
            ? "Searching…"
            : `${state.count} ${state.count === 1 ? "issue" : "issues"}`
        }
      </CommandStatus>
      <CommandEmpty>
        {(state) =>
          state.empty && !state.loading
            ? `No issues match “${state.query}”.`
            : null
        }
      </CommandEmpty>
      <CommandList>
        {results.items.map((issue) => (
          <CommandItem key={issue.value} value={issue.value}>
            {issue.label}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}
