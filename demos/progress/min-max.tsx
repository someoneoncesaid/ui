import { Progress } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Progress
      label="Account setup, step 3 of 5"
      value={3}
      min={1}
      max={5}
    />
  )
}
