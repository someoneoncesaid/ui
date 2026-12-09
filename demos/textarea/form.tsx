import { Textarea, ThemeButton } from "@oncesaid/ui"
import { useLog } from "../log"

export default function Demo() {
  const log = useLog()

  return (
    <form
      data-slot="stack"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        log(`Sent “${data.get("message")}”`)
      }}
    >
      <Textarea
        label="Message"
        name="message"
        required
        placeholder="Write a reply to Hollis Grant…"
      />
      <div data-slot="row">
        <ThemeButton type="submit">Send message</ThemeButton>
      </div>
    </form>
  )
}
