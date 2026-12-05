"use client";

import { SegmentedViewport } from "./segmented-viewport";
import { DemoFrame } from "./demo-frame";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";

function Example() {
  return (
    <Field>
      <FieldLabel>View</FieldLabel>
      <SegmentedViewport>
        <SegmentedControl defaultValue="list">
          <SegmentedControlIndicator />
          <SegmentedControlItem value="list">List</SegmentedControlItem>
          <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
          <SegmentedControlItem value="board">Board</SegmentedControlItem>
        </SegmentedControl>
      </SegmentedViewport>
      <SegmentedViewport>
        <SegmentedControl defaultValue="overview" aria-label="Project section">
          <SegmentedControlIndicator />
          {["Overview", "Activity", "Deployments", "Analytics", "Settings"].map(
            (label) => (
              <SegmentedControlItem key={label} value={label.toLowerCase()}>
                {label}
              </SegmentedControlItem>
            ),
          )}
        </SegmentedControl>
      </SegmentedViewport>
    </Field>
  );
}

export { Example };

export default function Demo() {
  return (
    <DemoFrame name="segmented-control">
      <Example />
    </DemoFrame>
  );
}
