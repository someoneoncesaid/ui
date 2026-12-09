import { Menubar, type MenubarMenu } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  const menus: MenubarMenu[] = [
    {
      label: "File",
      onAction: (value) => log(`Chose ${value}`),
      items: [
        { value: "new", label: "New Document", shortcut: "mod+n" },
        { value: "open", label: "Open…", shortcut: "mod+o" },
        {
          type: "submenu",
          label: "Open Recent",
          items: ["Q3 roadmap", "Launch checklist", "Offsite notes"],
        },
        { type: "separator" },
        {
          type: "submenu",
          label: "Export",
          items: ["PDF", "Markdown", "HTML"],
        },
        { value: "print", label: "Print…", shortcut: "mod+p" },
      ],
    },
    {
      label: "Edit",
      onAction: (value) => log(`Chose ${value}`),
      items: [
        { value: "undo", label: "Undo", shortcut: "mod+z" },
        { value: "redo", label: "Redo", shortcut: "mod+shift+z" },
        { type: "separator" },
        { value: "cut", label: "Cut", shortcut: "mod+x" },
        { value: "copy", label: "Copy", shortcut: "mod+c" },
        { value: "paste", label: "Paste", shortcut: "mod+v" },
      ],
    },
    {
      label: "View",
      onAction: (value) => log(`Chose ${value}`),
      items: [
        {
          type: "checkbox",
          value: "sidebar",
          label: "Show sidebar",
          defaultChecked: true,
          closeOnSelect: false,
        },
        { type: "separator" },
        {
          type: "radio-group",
          name: "appearance",
          label: "Appearance",
          defaultValue: "light",
          items: [
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ],
        },
      ],
    },
  ]

  return <Menubar menus={menus} />
}
