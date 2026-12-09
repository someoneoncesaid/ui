import { Textarea } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Textarea
      label="Notes"
      autoResize
      placeholder="Add notes for the delivery driver…"
      description="Your driver sees these notes."
    />
  )
}
