import { FileInput } from "oncesaid-ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <FileInput
        multiple
        label="Upload files"
        dropLabel="Drag and drop files here"
        triggerLabel="Browse Files"
      />
      <FileInput disabled label="Unavailable" />
    </div>
  )
}
