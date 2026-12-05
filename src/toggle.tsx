import { DemoFrame } from "./demo-frame";
import { Toggle, ToggleGroup, ToggleIcon } from "@ui-sdk/react/toggle";
import { BoldIcon, ItalicIcon, StarIcon, UnderlineIcon } from "lucide-react";

function Example() {
  return (
    <div data-slot="stack">
      <div data-slot="card">
        <div data-slot="stack">
          <h3>Q3 Roadmap</h3>
          <p data-slot="hint">Edited by Hollis Grant</p>
        </div>
        <Toggle aria-label="Star">
          <ToggleIcon data-variant="fill">
            <StarIcon />
          </ToggleIcon>
        </Toggle>
      </div>
      <ToggleGroup
        multiple
        defaultValue={["bold"]}
        aria-label="Text formatting"
      >
        {(
          [
            ["bold", BoldIcon],
            ["italic", ItalicIcon],
            ["underline", UnderlineIcon],
          ] as const
        ).map(([value, Icon]) => (
          <Toggle key={value} value={value} aria-label={value}>
            <span data-slot="toggle-content">
              <Icon aria-hidden="true" />
            </span>
          </Toggle>
        ))}
      </ToggleGroup>
    </div>
  );
}

export { Example };

export default function Demo() {
  return (
    <DemoFrame name="toggle">
      <Example />
    </DemoFrame>
  );
}
