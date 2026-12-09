import { PasswordInput } from "@oncesaid/ui"

export default function Demo() {
  return (
    <PasswordInput
      label="Wi-Fi password"
      description="Guests read it from here, so it starts shown."
      defaultVisible
      defaultValue="maple-orbit-42"
      autoComplete="new-password"
    />
  )
}
