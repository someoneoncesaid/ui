import {
  Field,
  FieldLabel,
  Radio,
  RadioGroup,
  RadioIndicator,
} from "@oncesaid/ui"

const plans = [
  {
    value: "hobby",
    label: "Hobby",
    description: "Free for personal projects.",
  },
  {
    value: "pro",
    label: "Pro",
    description: "$20 per month for growing teams.",
  },
  {
    value: "enterprise",
    label: "Enterprise",
    description: "Custom pricing and support.",
  },
]

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Plan</FieldLabel>
      <RadioGroup defaultValue="hobby" data-variant="cards">
        {plans.map((plan) => (
          <label data-slot="card" key={plan.value}>
            <span data-slot="stack">
              <span>{plan.label}</span>
              <span data-slot="hint">{plan.description}</span>
            </span>
            <Radio value={plan.value}>
              <RadioIndicator keepMounted />
            </Radio>
          </label>
        ))}
      </RadioGroup>
    </Field>
  )
}
