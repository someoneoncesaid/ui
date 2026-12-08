import { Resizable, ResizableHandle, ResizablePanel } from "@oncesaid/ui"

export default function Demo() {
  return (
    <div data-slot="stack">
      <Resizable>
        <ResizablePanel defaultSize={35} minSize={20}>
          <h3>Files</h3>
          <ul>
            <li>page.tsx</li>
            <li>layout.tsx</li>
            <li>globals.css</li>
          </ul>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" />
        <ResizablePanel defaultSize={65} minSize={40}>
          <Resizable orientation="vertical">
            <ResizablePanel defaultSize={60} minSize={30} collapsible>
              <h3>page.tsx</h3>
              <span data-slot="hint">Saved just now</span>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize editor" />
            <ResizablePanel defaultSize={40} minSize={30}>
              <h3>Terminal</h3>
              <span data-slot="hint">Ready on port 3000</span>
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
      <Resizable aria-label="Collapsible panels">
        <ResizablePanel defaultSize={30} minSize={20} collapsible>
          <h3>Sidebar</h3>
          <span data-slot="hint">Press Enter to hide</span>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize sidebar" />
        <ResizablePanel defaultSize={70} minSize={20} collapsible>
          <h3>Workspace</h3>
          <span data-slot="hint">Click the arrow to restore</span>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
