import {
  Listbox,
  ListboxItem,
  ListboxItemIcon,
} from "@oncesaid/ui"
import {
  Archive,
  ArrowRight,
  Mail,
  Pencil,
  Star,
} from "lucide-react"

const views = [
  { value: "inbox", label: "Inbox", Icon: Mail },
  { value: "starred", label: "Starred", Icon: Star },
  { value: "drafts", label: "Drafts", Icon: Pencil },
  { value: "archive", label: "Archive", Icon: Archive },
  { value: "next", label: "Next page", Icon: ArrowRight, mirror: true },
]

export default function Demo() {
  return (
    <Listbox defaultValue="inbox" aria-label="Mailbox">
      {views.map((view) => (
        <ListboxItem key={view.value} value={view.value}>
          <ListboxItemIcon mirror={view.mirror}>
            <view.Icon />
          </ListboxItemIcon>
          {view.label}
        </ListboxItem>
      ))}
    </Listbox>
  )
}
