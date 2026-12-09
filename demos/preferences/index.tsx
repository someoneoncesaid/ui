import {
  SegmentedControl,
  Preferences,
  createLocalStorage,
  createPreference,
  usePreference
} from "@oncesaid/ui"

import { useLog } from "../log"

const view = createPreference({
  values: ["list", "grid"],
  defaultValue: "list",
  attribute: "data-view",
  storage: createLocalStorage("ui-sdk-preferences-view")
})

const files = [
  { name: "Q3 roadmap.pdf", detail: "2.4 MB" },
  { name: "Launch checklist.md", detail: "12 KB" },
  { name: "Offsite photos", detail: "24 items" },
  { name: "Brand assets.zip", detail: "18 MB" }
]

export default function Demo() {
  const log = useLog()
  const { value } = usePreference(view)

  const choose = (next: string | null) => {
    if (next !== "list" && next !== "grid") return
    view.set(next, { reason: "press" })
    log(`Saved the ${next} view`)
  }

  return (
    <Preferences preferences={[view]}>
      <div data-slot="stack">
        <SegmentedControl
          aria-label="File view"
          value={value}
          onValueChange={choose}
          options={[
            { value: "list", label: "List" },
            { value: "grid", label: "Grid" }
          ]}
        />
        <ul data-slot="files" aria-label="Files">
          {files.map((file) => (
            <li key={file.name}>
              <span data-slot="file-name">{file.name}</span>
              <span data-slot="hint">{file.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </Preferences>
  )
}
