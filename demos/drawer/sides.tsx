import { Drawer, DrawerClose } from "@oncesaid/ui"

const sides = [
  {
    side: "top",
    label: "Top",
    title: "Notifications",
    description: "You're all caught up.",
  },
  {
    side: "right",
    label: "Right",
    title: "Cart",
    description: "2 items, $84.00.",
  },
  {
    side: "bottom",
    label: "Bottom",
    title: "Share",
    description: "Send this page to your team.",
  },
  {
    side: "left",
    label: "Left",
    title: "Menu",
    description: "Jump to a section of the docs.",
  },
] as const

export default function Demo() {
  return (
    <div data-slot="row">
      {sides.map(({ side, label, title, description }) => (
        <Drawer
          key={side}
          side={side}
          preventEdgeSwipe={side === "left" || side === "right"}
          trigger={label}
          title={title}
          description={description}
          footer={
            <DrawerClose data-variant="solid">Close</DrawerClose>
          }
        />
      ))}
    </div>
  )
}
