import { TokenInput, toLabel } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <TokenInput
      label="Message"
      placeholder="Write a message…"
      submitShortcut="mod+enter"
      onSubmit={(value) => log(`Sent ${toLabel(value)}`)}
    />
  )
}
