import { FileInput } from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <FileInput
        multiple
        label="Upload files"
        dropLabel="Drag and drop files here"
        triggerLabel="Browse Files"
      />
      <FileInput
        label="Upload an image"
        description="Images up to 2 MB"
        accept="image/*"
        maxSize={2 * 1024 * 1024}
      />
      <FileInput disabled label="Unavailable" />
    </div>
  )
}
