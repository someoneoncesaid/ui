import { copyFileSync, mkdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, "..")

mkdirSync(path.join(root, "dist"), { recursive: true })
copyFileSync(
  path.join(root, "src/styles.css"),
  path.join(root, "dist/styles.css")
)
