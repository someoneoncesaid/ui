import {
  Field,
  FieldLabel,
  SegmentedControl,
} from "@oncesaid/ui"

export default function Demo() {
  return (
    <Field>
      <FieldLabel>Vertical alignment</FieldLabel>
      <SegmentedControl
        orientation="vertical"
        defaultValue="middle"
        options={[
          { value: "top", label: "Top" },
          { value: "middle", label: "Middle" },
          { value: "bottom", label: "Bottom" },
        ]}
      />
    </Field>
  )
}
