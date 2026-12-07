/** Width of the mobile preview iframe, in CSS pixels. */
export const MOBILE_PREVIEW_WIDTH = 390

/** Minimum viewport height of the mobile preview, in CSS pixels. */
export const MOBILE_PREVIEW_MIN_HEIGHT = 640

/** Message type the embedded preview page posts to its parent frame. */
export const EMBED_HEIGHT_MESSAGE = "oncesaid-ui-rspress-plugin:demo-height"

export type EmbedHeightMessage = {
  type: typeof EMBED_HEIGHT_MESSAGE
  height: number
}
