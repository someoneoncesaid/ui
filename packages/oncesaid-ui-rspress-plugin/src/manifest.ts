import fs from "node:fs"
import path from "node:path"
import type { GenerateDemoManifestOptions } from "./types.js"

const SOURCE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".mjs"]
const DEMO_EXTENSIONS = [".tsx", ".ts"]
const DOC_EXTENSIONS = [".md", ".mdx"]
const SKIPPED_DIRECTORIES = new Set(["node_modules", ".git"])

const toPosix = (value: string) => value.replace(/\\/g, "/")

const stripCodeFences = (source: string) =>
  source.replace(/```[\s\S]*?```/g, "").replace(/~~~[\s\S]*?~~~/g, "")

function walk(directory: string, files: string[] = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (
      entry.name.startsWith(".") ||
      entry.name.startsWith("_") ||
      SKIPPED_DIRECTORIES.has(entry.name)
    ) {
      continue
    }
    const target = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(target, files)
    else files.push(target)
  }
  return files.sort()
}

function routeFor(docsDir: string, file: string) {
  let relative = toPosix(path.relative(docsDir, file)).replace(
    /\.(md|mdx)$/i,
    ""
  )
  relative = relative.replace(/\/index$/, "")
  if (relative === "index") relative = ""
  return relative ? `/${relative}` : "/"
}

/**
 * Index every demo file by the name docs use in `<Demo name="..." />`.
 * `demos/button/index.tsx` is `button`; `demos/button/form.tsx` is
 * `button-form`.
 */
function collectDemoFiles(demosDir: string) {
  const files = new Map<string, string>()

  for (const file of walk(demosDir)) {
    if (!DEMO_EXTENSIONS.includes(path.extname(file))) continue
    const relative = toPosix(path.relative(demosDir, file)).replace(
      /\.(tsx|ts)$/,
      ""
    )
    const key = relative.endsWith("/index")
      ? relative.slice(0, -"/index".length)
      : relative.replaceAll("/", "-")
    if (key) files.set(key, file)
  }

  return files
}

function collectDocsByDemo(docsDir: string) {
  const docsByDemo = new Map<string, string>()

  for (const file of walk(docsDir)) {
    if (!DOC_EXTENSIONS.includes(path.extname(file))) continue
    const source = stripCodeFences(fs.readFileSync(file, "utf8"))
    const route = routeFor(docsDir, file)

    for (const match of source.matchAll(
      /<Demo\b[^>]*\bname\s*=\s*["']([^"']+)["']/gs
    )) {
      if (!docsByDemo.has(match[1])) docsByDemo.set(match[1], route)
    }
  }

  return docsByDemo
}

function resolveLocalModule(fromDir: string, specifier: string) {
  const target = path.resolve(fromDir, specifier)
  const candidates = [
    target,
    ...SOURCE_EXTENSIONS.map((extension) => `${target}${extension}`),
    ...SOURCE_EXTENSIONS.map((extension) =>
      path.join(target, `index${extension}`)
    ),
  ]

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate
    }
  }

  return null
}

function collectDemoSourceFiles(entryFile: string, demosDir: string) {
  const files: string[] = []
  const seen = new Set([entryFile])

  const visit = (file: string) => {
    const source = fs.readFileSync(file, "utf8")
    for (const match of source.matchAll(
      /(?:from\s*|import\s*\(?\s*)["'](\.{1,2}\/[^"']+)["']/g
    )) {
      const resolved = resolveLocalModule(path.dirname(file), match[1])
      if (!resolved || seen.has(resolved)) continue
      // Only demo-local modules are shown; importing the UI package should
      // not pull the whole component library into the source panel.
      if (!resolved.startsWith(demosDir + path.sep)) continue
      seen.add(resolved)
      files.push(resolved)
      visit(resolved)
    }
  }

  visit(entryFile)
  return [entryFile, ...files]
}

function labelFor(key: string, overrides?: Record<string, string>) {
  if (overrides?.[key]) return overrides[key]
  return key
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

function importSpecifier(fromDir: string, target: string) {
  const relative = toPosix(path.relative(fromDir, target))
  return relative.startsWith(".") ? relative : `./${relative}`
}

const quote = (value: string) => JSON.stringify(value)
const lines = (items: string[]) => items.map((line) => `  ${line}`).join("\n")

export function generateDemoManifest(options: GenerateDemoManifestOptions) {
  const {
    docsDir,
    demosDir,
    outFile,
    sourceRoot,
    labelOverrides,
    brand,
    previewRoute,
    docsFallback,
  } = options

  for (const [label, directory] of [
    ["docsDir", docsDir],
    ["demosDir", demosDir],
  ] as const) {
    if (!fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) {
      throw new Error(
        `[@oncesaid/rspress-plugin] ${label} does not exist: ${directory}`
      )
    }
  }

  const docsByDemo = collectDocsByDemo(docsDir)
  const demoFiles = collectDemoFiles(demosDir)
  const entries: {
    key: string
    file: string
    scope: string
    sources: string[]
  }[] = []

  for (const key of [...docsByDemo.keys()].sort()) {
    const file =
      demoFiles.get(key) ??
      DEMO_EXTENSIONS.map((extension) =>
        path.join(demosDir, `${key}${extension}`)
      ).find((candidate) => fs.existsSync(candidate))

    if (!file) {
      console.warn(
        `[@oncesaid/rspress-plugin] ${key} is referenced by docs but ${toPosix(
          path.relative(process.cwd(), path.join(demosDir, `${key}.tsx`))
        )} is missing`
      )
      continue
    }

    const relative = toPosix(path.relative(demosDir, file)).replace(
      /\.(tsx|ts)$/,
      ""
    )

    entries.push({
      key,
      file,
      scope: relative.replace(/\/index$/, "") || key,
      sources: collectDemoSourceFiles(file, demosDir),
    })
  }

  const outDir = path.dirname(outFile)
  const demoComponentEntries = entries
    .map(({ key, file }) => {
      const specifier = importSpecifier(outDir, file).replace(
        /\.(tsx|ts)$/,
        ""
      )
      return `  ${quote(key)}: () => import(${quote(specifier)}),`
    })
    .join("\n")

  const sourceFileEntries = entries
    .map(({ key, sources }) => {
      const files = sources
        .map((file) => {
          const displayPath = toPosix(path.relative(sourceRoot, file))
          const rawSpecifier = `${importSpecifier(outDir, file)}?raw`
          return `    { path: ${quote(displayPath)}, load: () => import(${quote(
            rawSpecifier
          )}) },`
        })
        .join("\n")
      return `  ${quote(key)}: [\n${files}\n  ],`
    })
    .join("\n")

  const scopeEntries = entries
    .map(({ key, scope }) => `  ${quote(key)}: ${quote(scope)},`)
    .join("\n")

  const labelEntries = entries
    .map(
      ({ key }) =>
        `  ${quote(key)}: ${quote(labelFor(key, labelOverrides))},`
    )
    .join("\n")

  const docEntries = entries
    .map(
      ({ key }) =>
        `  ${quote(key)}: ${quote(docsByDemo.get(key) ?? docsFallback)},`
    )
    .join("\n")

  const manifest = `// Generated by @oncesaid/rspress-plugin. Do not edit by hand.
import type { ComponentType } from "react"

type DemoSourceFile = {
  path: string
  load: () => Promise<{ default: string }>
}

type DemoPreviewOptions = {
  route: string
  brand: string
  brandHref: string
  docsFallback: string
}

export const demoComponents: Record<
  string,
  () => Promise<{ default: ComponentType }>
> = {
${demoComponentEntries}
}

export const demoSourceFiles: Record<string, DemoSourceFile[]> = {
${sourceFileEntries}
}

export const demoScopes: Record<string, string> = {
${scopeEntries}
}

export const demoLabels: Record<string, string> = {
${labelEntries}
}

export const demoDocs: Record<string, string> = {
${docEntries}
}

export const previewOptions: DemoPreviewOptions = {
  route: ${quote(previewRoute)},
  brand: ${quote(brand)},
  brandHref: ${quote("/")},
  docsFallback: ${quote(docsFallback)},
}
`

  fs.mkdirSync(outDir, { recursive: true })
  const previous = fs.existsSync(outFile)
    ? fs.readFileSync(outFile, "utf8")
    : ""
  if (previous !== manifest) {
    fs.writeFileSync(outFile, manifest)
    console.log(
      `[@oncesaid/rspress-plugin] wrote ${entries.length} demos to ${toPosix(
        path.relative(process.cwd(), outFile)
      )}`
    )
  }
}
