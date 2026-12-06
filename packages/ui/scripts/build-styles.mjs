import { copyFileSync, cpSync } from "node:fs"

copyFileSync("src/theme.css", "dist/theme.css")
copyFileSync("src/components.css", "dist/components.css")
cpSync("src/styles", "dist/styles", { recursive: true })
