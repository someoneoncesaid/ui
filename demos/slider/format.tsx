import { Slider } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Slider
      label="Budget"
      min={0}
      max={5000}
      step={100}
      defaultValue={1500}
      showValue
      format={{
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }}
    />
  )
}
