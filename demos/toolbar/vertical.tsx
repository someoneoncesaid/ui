import {
  ToggleGroup,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
} from "@oncesaid/ui"
import {
  MousePointer2,
  Pencil,
  Square,
  Trash2,
  Type,
} from "lucide-react"
import { useLog } from "../log"

const tools = [
  { value: "select", label: "Select", icon: MousePointer2 },
  { value: "draw", label: "Draw", icon: Pencil },
  { value: "shape", label: "Shape", icon: Square },
  { value: "text", label: "Text", icon: Type },
]

export default function Demo() {
  const log = useLog()

  return (
    <Toolbar orientation="vertical" aria-label="Canvas">
      <ToggleGroup
        defaultValue={["select"]}
        deselectable={false}
        orientation="vertical"
        aria-label="Tool"
        items={tools.map((tool) => ({
          value: tool.value,
          label: tool.label,
          icon: <tool.icon aria-hidden="true" />,
        }))}
        onValueChange={([value]) =>
          log(`${tools.find((tool) => tool.value === value)?.label} tool`)
        }
      />
      <ToolbarSeparator />
      <ToolbarButton
        aria-label="Delete"
        onClick={() => log("Deleted selection")}
      >
        <Trash2 aria-hidden="true" />
      </ToolbarButton>
    </Toolbar>
  )
}
