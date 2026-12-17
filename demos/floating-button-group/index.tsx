import { useState } from "react"
import {
  FloatingButtonGroup,
  type FloatingButtonGroupItem,
} from "@oncesaid/ui"
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Group,
  Trash2,
  Ungroup,
} from "lucide-react"

export default function Demo() {
  const [selected, setSelected] = useState("select")
  const [copies, setCopies] = useState(0)
  const items: FloatingButtonGroupItem[] = [
    {
      id: "select",
      label: "选择 V",
      icon: <ArrowRight aria-hidden="true" />,
      iconOnly: true,
      pressed: selected === "select",
      onSelect: () => setSelected("select"),
    },
    {
      id: "pan",
      label: "平移 H",
      icon: <ArrowLeft aria-hidden="true" />,
      iconOnly: true,
      pressed: selected === "pan",
      onSelect: () => setSelected("pan"),
    },
    { type: "separator" },
    { id: "undo", label: "撤销", shortcut: "mod+z" },
    { id: "redo", label: "重做", shortcut: "mod+shift+z", disabled: true },
    { type: "separator" },
    { id: "group", label: "编组", icon: <Group aria-hidden="true" /> },
    { id: "ungroup", label: "取消编组", icon: <Ungroup aria-hidden="true" />, disabled: true },
    {
      id: "copy",
      label: copies > 0 ? "已复制" : "复制",
      icon: <Copy aria-hidden="true" />,
      reserveLabels: ["已复制"],
      onSelect: () => setCopies(copies + 1),
    },
    {
      id: "delete",
      label: "删除",
      icon: <Trash2 aria-hidden="true" />,
      onSelect: () => setSelected("select"),
    },
  ]

  return (
    <div data-slot="stack">
      <section>
        <h3>悬浮工具条 · sm</h3>
        <FloatingButtonGroup
          label="画布工具"
          variant="floating"
          size="sm"
          items={items}
        />
      </section>
      <section>
        <h3>安静托盘 · md</h3>
        <FloatingButtonGroup
          label="编辑操作"
          items={items}
        />
      </section>
    </div>
  )
}
