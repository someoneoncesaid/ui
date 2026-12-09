import { PasswordInput } from "@oncesaid/ui"

export default function Demo() {
  return (
    <PasswordInput
      label="Password"
      description="This account uses single sign-on."
      defaultValue="maple-orbit-42"
      disabled
    />
  )
}
