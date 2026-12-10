import { Switch } from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <Switch label="Product updates" />
      <Switch label="Security alerts" defaultChecked disabled />
    </div>
  )
}
