import {
  Input,
  PasswordInput,
  ThemeButton,
} from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        log(
          `Signed in as ${data.get("email")}, with a password of ${String(data.get("password")).length} characters`
        )
      }}
    >
      <Input
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="username"
        placeholder="hollis@example.com"
      />
      <PasswordInput
        label="Password"
        name="password"
        required
        autoComplete="current-password"
        description="Use at least 8 characters."
      />
      <div data-slot="row">
        <ThemeButton type="submit">Sign in</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          Reset
        </ThemeButton>
      </div>
    </form>
  )
}
