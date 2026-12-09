import {
  Toggle,
  ToggleIcon,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator
} from "@oncesaid/ui"

import { BoldIcon, ItalicIcon, LinkIcon, UnderlineIcon } from "lucide-react"
import { useLog } from "../log"

const styles = [
  { label: "Bold", icon: BoldIcon },
  { label: "Italic", icon: ItalicIcon },
  { label: "Underline", icon: UnderlineIcon }
]

export default function Demo() {
  const log = useLog()
  return (
    <div data-slot="stack">
      <Toolbar aria-label="Formatting">
        {styles.map(({ label, icon: Icon }) => (
          <Toggle
            key={label}
            aria-label={label}
            defaultPressed={label === "Bold"}
            onPressedChange={(pressed) =>
              log(`${label} ${pressed ? "on" : "off"}`)
            }
          >
            <ToggleIcon>
              <Icon />
            </ToggleIcon>
          </Toggle>
        ))}
        <ToolbarSeparator />
        <ToolbarButton
          aria-label="Insert link"
          onClick={() => log("Insert link")}
        >
          <LinkIcon aria-hidden="true" />
        </ToolbarButton>
      </Toolbar>
      <Toolbar aria-label="Document actions">
        <ToolbarButton onClick={() => log("Saved")}>Save</ToolbarButton>
        <ToolbarButton disabled>Publish</ToolbarButton>
      </Toolbar>
    </div>
  )
}
