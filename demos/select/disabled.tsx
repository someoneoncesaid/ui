import { Select } from "@oncesaid/ui"

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "commenter", label: "Commenter" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
]

export default function Demo() {
  return (
    <Select
      label="Role"
      description="Contact the workspace owner to change your role."
      placeholder="Select a role"
      options={roles}
      defaultValue="editor"
      disabled
    />
  )
}
