import {
  Field,
  FieldLabel,
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@oncesaid/ui"

const channels = [
  { label: "Bass", value: 50 },
  { label: "Treble", value: 25 },
]

export default function Demo() {
  return (
    <div data-slot="row">
      {channels.map((channel) => (
        <Field key={channel.label}>
          <Slider orientation="vertical" defaultValue={channel.value}>
            <SliderControl>
              <SliderTrack>
                <SliderIndicator />
                <SliderThumb />
              </SliderTrack>
            </SliderControl>
          </Slider>
          <FieldLabel>{channel.label}</FieldLabel>
        </Field>
      ))}
    </div>
  )
}
