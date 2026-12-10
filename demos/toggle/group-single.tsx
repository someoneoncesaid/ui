import { Toggle, ToggleGroup, ToggleIcon } from "@oncesaid/ui"
import {
  TextAlignCenterIcon,
  TextAlignEndIcon,
  TextAlignStartIcon,
} from "lucide-react"

const alignments = [
  {
    value: "start",
    label: "Align start",
    Icon: TextAlignStartIcon,
    mirror: true,
  },
  {
    value: "center",
    label: "Align center",
    Icon: TextAlignCenterIcon,
    mirror: false,
  },
  { value: "end", label: "Align end", Icon: TextAlignEndIcon, mirror: true },
]

export default function Demo() {
  return (
    <ToggleGroup
      defaultValue={["start"]}
      deselectable={false}
      aria-label="Text alignment"
    >
      {alignments.map((item) => (
        <Toggle key={item.value} value={item.value} aria-label={item.label}>
          <ToggleIcon mirror={item.mirror}>
            <item.Icon />
          </ToggleIcon>
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
