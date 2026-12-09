import { OTPInput } from "@oncesaid/ui"

export default function Demo() {
  return (
    <OTPInput
      label="Device code"
      maxLength={6}
      pattern={/[0-9A-F]/i}
      inputMode="text"
    />
  )
}
