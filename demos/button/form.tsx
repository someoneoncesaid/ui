import { Input, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        const email = String(new FormData(event.currentTarget).get("email"))
        log(`订阅 ${email}`)
      }}
    >
      <Input
        label="邮箱"
        name="email"
        type="email"
        defaultValue="ada@example.com"
      />
      <div data-slot="row">
        <ThemeButton type="submit">订阅</ThemeButton>
        <ThemeButton type="reset" variant="secondary">
          重置
        </ThemeButton>
      </div>
    </form>
  )
}
