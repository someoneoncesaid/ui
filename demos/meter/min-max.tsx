import { Meter } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Meter
      label="Credit score"
      value={720}
      min={300}
      max={850}
      format={{ style: "decimal" }}
    />
  )
}
