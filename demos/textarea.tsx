import { useState } from "react"
import { Textarea } from "@oncesaid/ui"

export default function Demo() {
  const [value, setValue] = useState("")

  return (
    <Textarea
      label="Message"
      placeholder="Type your message here…"
      value={value}
      onValueChange={setValue}
      description={`${value.length} characters`}
    />
  )
}
