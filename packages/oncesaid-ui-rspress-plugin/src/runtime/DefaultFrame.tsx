import type { DemoFrameComponentProps } from "../types.js"

/**
 * Plain fallback shell. Consumers can pass `frame` to the plugin to wrap each
 * preview in their own card without making the plugin depend on a UI library.
 */
export default function DefaultFrame({ children }: DemoFrameComponentProps) {
  return <div className="demo-frame">{children}</div>
}
