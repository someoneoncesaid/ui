import { ScrollArea } from "@oncesaid/ui"

const delays = [
  { value: 0, label: "No delay" },
  { value: 2000, label: "2000 ms delay" },
]

const tags = Array.from(
  { length: 20 },
  (_, index) => `v1.2.0-beta.${50 - index}`
)

export default function Demo() {
  return (
    <div data-slot="grid">
      {delays.map((delay) => (
        <div data-slot="stack" key={delay.value}>
          <span data-slot="hint">{delay.label}</span>
          <ScrollArea
            type="scroll"
            scrollHideDelay={delay.value}
            viewportLabel={delay.label}
          >
            <ul>
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      ))}
    </div>
  )
}
