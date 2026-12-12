// Sync the repo-root DESIGN.md contract into the docs site's public
// assets so the design overview page can offer it as a download.
// The copy under docs/public/ is generated — edit DESIGN.md at the root.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const docsSiteDir = path.resolve(scriptDir, "..")
const repoRoot = path.resolve(docsSiteDir, "..")
const source = path.join(repoRoot, "DESIGN.md")
const destDir = path.join(docsSiteDir, "docs", "public")
const dest = path.join(destDir, "DESIGN.md")

if (!existsSync(source)) {
  console.error(`copy-design-md: source not found: ${source}`)
  process.exit(1)
}

mkdirSync(destDir, { recursive: true })
copyFileSync(source, dest)
console.log(
  `copy-design-md: DESIGN.md -> ${path.relative(repoRoot, dest)}`
)

// Per-tone design references split out of DESIGN.md (design/<tone>.md)
// ship alongside it so relative links from the contract keep resolving.
const designDir = path.join(repoRoot, "design")
const destDesignDir = path.join(destDir, "design")
if (existsSync(designDir)) {
  mkdirSync(destDesignDir, { recursive: true })
  for (const file of readdirSync(designDir)) {
    if (file.endsWith(".md")) {
      copyFileSync(path.join(designDir, file), path.join(destDesignDir, file))
    }
  }
  console.log(
    `copy-design-md: design/*.md -> ${path.relative(repoRoot, destDesignDir)}`,
  )
}
