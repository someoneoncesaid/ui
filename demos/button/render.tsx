import { ThemeButton } from "@oncesaid/ui"

export default function Demo() {
  return (
    <ThemeButton
      render={(props, state) => (
        <button {...props}>
          {state.pending ? "保存中…" : state.error ? "重试保存" : "保存更改"}
        </button>
      )}
      onClick={async () => {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        throw new Error("Couldn't save")
      }}
    />
  )
}
