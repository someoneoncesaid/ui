import { SegmentedControl } from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <SegmentedControl
        aria-label="Theme"
        defaultValue="system"
        disabled
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
          { value: "system", label: "System" },
        ]}
      />
      <SegmentedControl
        aria-label="Billing period"
        defaultValue="monthly"
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly" },
          { value: "lifetime", label: "Lifetime", disabled: true },
        ]}
      />
    </div>
  )
}
