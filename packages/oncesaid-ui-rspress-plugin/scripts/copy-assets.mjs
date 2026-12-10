import { copyFileSync, mkdirSync } from "node:fs"
import path from "node:path"

const assets = [
  "demo-frame.css",
  "preview-page.css",
  "site-metrics.css",
  "styles.css",
]

mkdirSync("dist/runtime", { recursive: true })

for (const asset of assets) {
  copyFileSync(
    path.join("src/runtime", asset),
    path.join("dist/runtime", asset)
  )
}
