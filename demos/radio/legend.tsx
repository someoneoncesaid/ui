import {
  FieldDescription,
  FieldLegend,
  FieldSet,
  Radio,
  RadioGroup,
  RadioIndicator,
} from "@oncesaid/ui"

const periods = [
  { value: "monthly", label: "Monthly", price: "$12 per month" },
  { value: "yearly", label: "Yearly", price: "$120 per year" },
]

export default function Demo() {
  return (
    <FieldSet>
      <FieldLegend>Billing period</FieldLegend>
      <FieldDescription>
        Yearly billing gets you two months free.
      </FieldDescription>
      <RadioGroup defaultValue="monthly">
        {periods.map((period) => (
          <label data-slot="label" key={period.value}>
            <Radio value={period.value}>
              <RadioIndicator />
            </Radio>
            {period.label}
            <span data-slot="hint">({period.price})</span>
          </label>
        ))}
      </RadioGroup>
    </FieldSet>
  )
}
