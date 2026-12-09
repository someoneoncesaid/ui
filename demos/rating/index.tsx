import { Rating } from "@oncesaid/ui"

export default function Demo() {
  return (
    <Rating
      label="Rate your experience"
      aria-label="Rate your experience"
      defaultValue={3}
      showValue
    />
  )
}
