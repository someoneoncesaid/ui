import { Slider } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Slider
      label="Price"
      defaultValue={[25, 50]}
      showValue
      step={5}
      format={{
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }}
    />
  )
}
