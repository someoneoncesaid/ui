import { Slider } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Slider
      label="Opacity"
      min={0}
      max={100}
      step={10}
      defaultValue={40}
      showValue
    />
  )
}
