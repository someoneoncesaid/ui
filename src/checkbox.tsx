import { DemoFrame } from "./demo-frame"
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox"

const options = [
  { label: "Accept terms and conditions", checked: false, disabled: false },
  {
    label: "Partial selection",
    checked: "indeterminate" as const,
    disabled: false,
  },
  { label: "Unavailable option", checked: false, disabled: true },
]

function Example() {
  return (
    <div data-slot="stack">
      {options.map((option) => (
        <label data-slot="label" key={option.label}>
          <Checkbox defaultChecked={option.checked} disabled={option.disabled}>
            <CheckboxIndicator keepMounted>
              {(state) => (
                <svg
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d={
                      state.indeterminate
                        ? "M4.75 9 L9 9 L13.25 9"
                        : "M4.25 9.25 L7.25 12.25 L13.75 5.75"
                    }
                    pathLength={1}
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </CheckboxIndicator>
          </Checkbox>
          {option.label}
        </label>
      ))}
    </div>
  )
}

function Demo() {
  return (
    <DemoFrame name="checkbox">
      <Example />
    </DemoFrame>
  )
}

export { Example, Demo as default }
