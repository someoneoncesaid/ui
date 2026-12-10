import { Tabs } from "@oncesaid/ui"
import { Archive, Mail, Reply } from "lucide-react"

export default function Demo() {
  return (
    <Tabs
      defaultValue="inbox"
      label="Mail"
      items={[
        {
          value: "inbox",
          label: "Inbox",
          icon: <Mail aria-hidden="true" />,
          content: "3 new messages from Inès Moreau and Kofi Mensah.",
        },
        {
          value: "replies",
          label: "Replies",
          icon: <Reply aria-hidden="true" data-mirror="" />,
          content: "Wren Takahashi replied to your message about the launch.",
        },
        {
          value: "archive",
          label: "Archive",
          icon: <Archive aria-hidden="true" />,
          content: "Messages you archived stay here and in search.",
        },
      ]}
    />
  )
}
