;
import { Toggle, ToggleGroup, ToggleIcon } from "@oncesaid/ui"
import { BoldIcon, ItalicIcon, StarIcon, UnderlineIcon } from "lucide-react";

export default function Demo() {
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
      <ToggleGroup
        multiple
        defaultValue={["bold"]}
        aria-label="Text formatting with labels"
        items={[
          { value: "bold", label: "Bold", icon: <BoldIcon /> },
          { value: "italic", label: "Italic", icon: <ItalicIcon /> },
          { value: "underline", label: "Underline", icon: <UnderlineIcon /> },
        ]}
      />
    </div>
  );
}
