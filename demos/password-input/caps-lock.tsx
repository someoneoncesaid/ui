import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@oncesaid/ui"
import { Eye, EyeOff, Lock } from "lucide-react"

export default function Demo() {
  return (
    <PasswordInput label="Password" name="password">
      {(state) => (
        <>
          <PasswordInputControl />
          {state.capsLock ? (
            <Lock aria-label="Caps Lock is on" data-slot="password-caps-lock" />
          ) : null}
          <PasswordInputToggle aria-label="Show password">
            {(toggle) =>
              toggle.visible ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )
            }
          </PasswordInputToggle>
        </>
      )}
    </PasswordInput>
  )
}
