import { NumberInput } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <NumberInput
      label="Quantity"
      defaultValue={1}
      min={1}
      onValueCommit={(value) => log(`Quantity ${value ?? "empty"}`)}
    />
  )
}
