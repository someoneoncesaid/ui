import { DemoFrame } from "./demo-frame"
import { Select } from "oncesaid-ui"

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "commenter", label: "Commenter" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
]

function Example() {
  return (
    <Select
      label="Role"
      placeholder="Select a role"
      options={roles}
      defaultValue="viewer"
    />
  )
}

export { Example }

export default function Demo() {
  return (
    <DemoFrame name="select">
      <Example />
    </DemoFrame>
  )
}
