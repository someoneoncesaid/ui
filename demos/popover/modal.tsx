import { useState } from "react"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Select,
  Textarea,
} from "@oncesaid/ui"

const modes = [
  { value: "false", label: "Non-modal" },
  { value: "trap-focus", label: "Trap focus" },
  { value: "true", label: "Modal" },
]

type Mode = "false" | "trap-focus" | "true"

const notes = {
  false: "Tab can leave, and focus leaving closes it.",
  "trap-focus": "Tab stays inside. The page still scrolls and takes clicks.",
  true: "Tab stays inside. The page is inert and doesn't scroll.",
}

export default function Demo() {
  const [mode, setMode] = useState<Mode>("false")
  const modal = mode === "true" ? true : mode === "false" ? false : "trap-focus"

  return (
    <div data-slot="stack">
      <div data-slot="controls">
        <Select
          label="Modal"
          options={modes}
          value={mode}
          onValueChange={(next) => next && setMode(next as Mode)}
        />
      </div>
      <Popover modal={modal}>
        <PopoverTrigger>Add note</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Add a note</PopoverTitle>
          <PopoverDescription>{notes[mode]}</PopoverDescription>
          <Textarea label="Note" placeholder="Write a note…" />
        </PopoverContent>
      </Popover>
    </div>
  )
}
