import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Menubar,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Menubar orientation="vertical">
      {["Inbox", "Drafts", "Archive"].map((label) => (
        <Menu key={label}>
          <MenuTrigger>{label}</MenuTrigger>
          <MenuContent>
            <MenuItem>Open {label}</MenuItem>
            <MenuItem>Mark all as read</MenuItem>
          </MenuContent>
        </Menu>
      ))}
    </Menubar>
  )
}
