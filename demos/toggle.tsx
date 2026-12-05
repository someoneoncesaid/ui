import { DemoFrame } from "./demo-frame";
import { Toggle, ToggleGroup, ToggleIcon } from "oncesaid-ui"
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
        items={[
          { value: "bold", ariaLabel: "bold", icon: <BoldIcon /> },
          { value: "italic", ariaLabel: "italic", icon: <ItalicIcon /> },
          { value: "underline", ariaLabel: "underline", icon: <UnderlineIcon /> },
        ]}
      />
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
