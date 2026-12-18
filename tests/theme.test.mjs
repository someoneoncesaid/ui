import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import test from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const themeCss = readFileSync(
  new URL("../packages/ui/src/theme.css", import.meta.url),
  "utf8"
)
const sourcePath = new URL("../packages/ui/src/index.tsx", import.meta.url).pathname
const sourceRequire = createRequire(sourcePath)

function transpile(filePath) {
  return ts.transpileModule(readFileSync(filePath, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText
}

function resolveLocal(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier)
  for (const candidate of [base, `${base}.tsx`, `${base}.ts`]) {
    if (existsSync(candidate) && !statSync(candidate).isDirectory())
      return candidate
  }
  throw new Error(`Cannot resolve ${specifier} from ${fromFile}`)
}

function loadModule(filePath) {
  const module = { exports: {} }
  const load = (specifier) => {
    if (specifier.endsWith(".css")) return {}
    const target = specifier.startsWith(".")
      ? resolveLocal(filePath, specifier)
      : specifier
    return specifier.startsWith(".")
      ? loadModule(target)
      : sourceRequire(target)
  }
  new Function("require", "module", "exports", transpile(filePath))(
    load,
    module,
    module.exports
  )
  return module.exports
}

const moduleExports = loadModule(sourcePath)

const { ThemeRoot, ThemeButton, ButtonGroup, Alert } = moduleExports

function readTokens(block) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((match) => [
      match[1].replace(/^tile-/, ""),
      match[2],
    ])
  )
}

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    )
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

function contrast(first, second) {
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const baseBlock = themeCss.match(/^\[data-sink-theme\] \{([\s\S]*?)\n\}/)[1]
const baseTokens = readTokens(baseBlock)
// Each non-default tone ships as its own on-demand stylesheet
// (styles/theme-<tone>.css); theme.css itself only carries the base and
// white tokens plus the shared button styles.
const toneStyleSources = [
  themeCss,
  ...["paper", "ink", "klein", "apple", "field", "canvas", "rednote", "jike", "xiaoyuzhou", "cherry", "board", "native"].map((tone) =>
    readFileSync(
      new URL(`../packages/ui/src/styles/theme-${tone}.css`, import.meta.url),
      "utf8"
    )
  ),
]
const toneBlocks = Object.fromEntries(
  toneStyleSources.flatMap((source) =>
    [...source.matchAll(
      /\[data-sink-theme\]\[data-tone="([^"]+)"\] \{([\s\S]*?)\n\}/g
    )].map((match) => [match[1], readTokens(match[2])])
  )
)
const palettes = {
  white: baseTokens,
  ...Object.fromEntries(
    Object.entries(toneBlocks).map(([tone, tokens]) => [
      tone,
      { ...baseTokens, ...tokens },
    ])
  ),
}

test("ThemeRoot renders its tone, appearance and native props", () => {
  const markup = renderToStaticMarkup(
    React.createElement(ThemeRoot, {
      tone: "paper",
      appearance: "dark",
      className: "custom-card",
      "aria-label": "Project theme",
    })
  )

  assert.match(markup, /data-sink-theme=""/)
  assert.match(markup, /data-theme-root=""/)
  assert.match(markup, /data-tone="paper"/)
  assert.match(markup, /data-appearance="dark"/)
  assert.match(markup, /class="custom-card"/)
  assert.match(markup, /aria-label="Project theme"/)
})

test("ThemeRoot defaults to white without forcing an appearance", () => {
  const markup = renderToStaticMarkup(React.createElement(ThemeRoot))

  assert.match(markup, /data-tone="white"/)
  assert.doesNotMatch(markup, /data-appearance/)
})

test("ThemeButton maps public variants and sizes to ui-sdk state attributes", () => {
  const markup = renderToStaticMarkup(
    React.createElement(ThemeButton, {
      variant: "danger",
      size: "lg",
      disabled: true,
      "aria-label": "Delete project",
    })
  )

  assert.match(markup, /data-sink-button=""/)
  assert.match(markup, /data-variant="destructive"/)
  assert.match(markup, /data-size="lg"/)
  assert.match(markup, /disabled=""/)
  assert.match(markup, /aria-label="Delete project"/)
})

test("ThemeButton defaults to the primary medium button", () => {
  const markup = renderToStaticMarkup(
    React.createElement(ThemeButton, null, "Save changes")
  )

  assert.match(markup, /data-variant="solid"/)
  assert.match(markup, /data-size="md"/)
  assert.match(markup, />Save changes</)
})

test("custom tones retain their text and control contrast", () => {
  assert.deepEqual(Object.keys(palettes).sort(), [
    "apple",
    "board",
    "canvas",
    "cherry",
    "field",
    "ink",
    "jike",
    "klein",
    "native",
    "paper",
    "rednote",
    "white",
    "xiaoyuzhou",
  ])

  for (const [tone, tokens] of Object.entries(palettes).filter(
    ([tone]) => tone !== "white"
  )) {
    const checks = [
      ["primary text", tokens["accent-ink"], tokens.accent, 4.5],
      [
        "primary text on hover",
        tokens["accent-ink"],
        tokens["accent-hover"],
        4.5,
      ],
      ["body text", tokens.ink, tokens.bg, 4.5],
      ["secondary text", tokens["ink-2"], tokens.bg, 4.5],
      ["danger text", tokens.danger, tokens.surface, 4.5],
      ["control edge", tokens["control-border"], tokens.surface, 3],
      ["control hover edge", tokens["border-strong"], tokens.surface, 3],
      ["focus ring", tokens.accent, tokens.bg, 3],
    ]

    // Jike's accent is a bright brand yellow and native's accent is the
    // spec glow: ink text on either passes the primary checks, but
    // neither can form a visible ring on white, so those tone files
    // deepen their focus-ring tokens (halo / ring) to a darker hue
    // instead of the accent.
    const applicable =
      tone === "jike" || tone === "native"
        ? checks.filter(([label]) => label !== "focus ring")
        : checks

    for (const [label, foreground, background, minimum] of applicable) {
      const ratio = contrast(foreground, background)
      assert.ok(
        ratio >= minimum,
        `${tone}: ${label} contrast ${ratio.toFixed(2)} is below ${minimum}:1`
      )
    }
  }
})

test("ThemeRoot renders the field tone", () => {
  const markup = renderToStaticMarkup(
    React.createElement(ThemeRoot, { tone: "field" }, "Instrument")
  )

  assert.match(markup, /data-tone="field"/)
})

test("the field tone carries the instrument screen and signal tokens", () => {
  const fieldCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-field.css", import.meta.url),
    "utf8"
  )
  const fieldBlock = fieldCss.match(
    /\[data-sink-theme\]\[data-tone="field"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#ffffff"],
    ["--tile-surface", "#f5f5f5"],
    ["--tile-surface-2", "#e5e5e5"],
    ["--tile-ink", "#0f0e12"],
    ["--tile-rule", "#e5e5e5"],
    ["--tile-screen", "#0f0e12"],
    ["--tile-signal", "#f05a24"],
    ["--tile-encoder-blue", "#0071bb"],
    ["--tile-encoder-green", "#006837"],
    ["--tile-encoder-yellow", "#fab413"],
  ]) {
    assert.match(fieldBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(fieldBlock, /--radius-control: 10px;/)
  assert.match(fieldBlock, /--radius-surface: 12px;/)
  assert.match(
    fieldCss,
    /\[data-sink-theme\]\[data-tone="field"\]\[data-appearance="dark"\]/
  )
  // Tone styles ship as separate on-demand entries, not inside the
  // default bundle: components.css carries no single-tone stylesheet.
  const componentsCss = readFileSync(
    new URL("../packages/ui/src/components.css", import.meta.url),
    "utf8"
  )
  assert.doesNotMatch(componentsCss, /theme-(paper|ink|klein|apple|field|canvas|rednote|jike|xiaoyuzhou|cherry|board|native)\.css/)
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-field.css"],
    "./dist/styles/theme-field.css"
  )
  const fieldExtras = fieldCss
  assert.match(
    fieldExtras,
    /@scope \(\[data-theme-components\]\[data-tone="field"\]\)/
  )
  assert.match(fieldExtras, /--shadow-1: 0 0 0 1px var\(--line-faint\);/)
})

test("the xiaoyuzhou tone carries the sky paper and signal tokens", () => {
  const xiaoyuzhouCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-xiaoyuzhou.css", import.meta.url),
    "utf8"
  )
  const xiaoyuzhouBlock = xiaoyuzhouCss.match(
    /\[data-sink-theme\]\[data-tone="xiaoyuzhou"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#f4f7fa"],
    ["--tile-surface", "#ffffff"],
    ["--tile-ink", "#16222d"],
    ["--tile-accent-tint", "#e6f5fc"],
    ["--tile-signal", "#25aee5"],
    ["--tile-control-track", "#cfdae3"],
  ]) {
    assert.match(xiaoyuzhouBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(xiaoyuzhouBlock, /--radius-control: 20px;/)
  assert.match(xiaoyuzhouBlock, /--radius-surface: 24px;/)
  assert.match(
    xiaoyuzhouCss,
    /\[data-sink-theme\]\[data-tone="xiaoyuzhou"\]\[data-appearance="dark"\]/
  )
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-xiaoyuzhou.css"],
    "./dist/styles/theme-xiaoyuzhou.css"
  )
  // Extras: sky-mist wash over the top of the paper and ring-free soft
  // elevation (no hairline ring shadows like field/canvas).
  assert.match(
    xiaoyuzhouCss,
    /@scope \(\[data-theme-components\]\[data-tone="xiaoyuzhou"\]\)/
  )
  assert.match(xiaoyuzhouCss, /#ddf1fb 0%/)
  assert.match(
    xiaoyuzhouCss,
    /--shadow-1: 0 4px 16px rgb\(22 34 45 \/ 6%\);/
  )
})

test("the native tone carries the warm canvas, amber tint and glow tokens", () => {
  const nativeCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-native.css", import.meta.url),
    "utf8"
  )
  const nativeBlock = nativeCss.match(
    /\[data-sink-theme\]\[data-tone="native"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#f6f6f4"],
    ["--tile-surface", "#fbfbfa"],
    ["--tile-surface-2", "#ecece9"],
    ["--tile-ink", "#111113"],
    ["--tile-ink-2", "#6e6e73"],
    ["--tile-accent", "#f2c97a"],
    ["--tile-accent-ink", "#111113"],
    ["--tile-signal", "#b4791f"],
    ["--tile-glow", "#f2c97a"],
    ["--tile-mist", "#dce5eb"],
    ["--tile-control-track", "#ecece9"],
  ]) {
    assert.match(nativeBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(nativeBlock, /--radius-row: 24px;/)
  assert.match(nativeBlock, /--radius-popup: 26px;/)
  assert.match(nativeBlock, /--radius-surface: 28px;/)
  assert.match(
    nativeCss,
    /\[data-sink-theme\]\[data-tone="native"\]\[data-appearance="dark"\]/
  )
  assert.match(nativeCss, /--tile-bg: #0b0b0d;/)
  assert.match(nativeCss, /--tile-accent: #f3cb84;/)
  assert.match(nativeCss, /--tile-signal: #e9b45c;/)
  assert.match(nativeCss, /--halo: var\(--tile-signal\);/)
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-native.css"],
    "./dist/styles/theme-native.css"
  )
  // Extras: quiet atmosphere (mist + glow pool), glass floating layers,
  // and the glow primary capsule carrying ink type.
  assert.match(
    nativeCss,
    /@scope \(\[data-theme-components\]\[data-tone="native"\]\)/
  )
  assert.match(nativeCss, /rgb\(220 229 235 \/ 90%\) 0%/ )
  assert.match(nativeCss, /background: var\(--tile-glow\);/)
  assert.match(
    nativeCss,
    /--shadow-1:\s*\n\s*inset 0 1px 0 rgb\(255 255 255 \/ 95%\),/
  )
})

test("the cherry tone carries the warm paper and cherry tokens", () => {
  const cherryCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-cherry.css", import.meta.url),
    "utf8"
  )
  const cherryBlock = cherryCss.match(
    /\[data-sink-theme\]\[data-tone="cherry"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#fcfbf8"],
    ["--tile-surface-2", "#f4f2ee"],
    ["--tile-ink", "#444444"],
    ["--tile-rule", "#e7e4df"],
    ["--tile-cherry", "#dd4c4f"],
    ["--tile-selection-fill", "#dd4c4f"],
    ["--tile-sidebar", "#2b2d31"],
  ]) {
    assert.match(cherryBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(cherryBlock, /--radius-control: 8px;/)
  assert.match(cherryBlock, /--radius-surface: 10px;/)
  assert.match(
    cherryCss,
    /\[data-sink-theme\]\[data-tone="cherry"\]\[data-appearance="dark"\]/
  )
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-cherry.css"],
    "./dist/styles/theme-cherry.css"
  )
  // Extras: hairline-only elevation, the cherry caret, and text tabs
  // with a cherry tick (no pills, no shadows).
  assert.match(
    cherryCss,
    /@scope \(\[data-theme-components\]\[data-tone="cherry"\]\)/
  )
  assert.match(cherryCss, /caret-color: var\(--tile-cherry\);/)
  assert.match(
    cherryCss,
    /--shadow-1: 0 0 0 1px var\(--line-faint\);/
  )
})

test("the board tone carries the canvas, select and presence tokens", () => {
  const boardCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-board.css", import.meta.url),
    "utf8"
  )
  const boardBlock = boardCss.match(
    /\[data-sink-theme\]\[data-tone="board"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#ffffff"],
    ["--tile-surface-2", "#f5f5f5"],
    ["--tile-ink", "#000000"],
    ["--tile-ink-2", "#5e5e5e"],
    ["--tile-rule", "#e6e6e6"],
    ["--tile-select", "#0d99ff"],
    ["--tile-select-tint", "#e5f4ff"],
    ["--tile-dot", "#d4d4d4"],
    ["--tile-measure", "#ff3737"],
    ["--tile-selection-fill", "#0b76cc"],
  ]) {
    assert.match(boardBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(boardBlock, /--radius-row: 6px;/)
  assert.match(boardBlock, /--radius-control: 8px;/)
  assert.match(boardBlock, /--radius-surface: 16px;/)
  assert.match(
    boardCss,
    /\[data-sink-theme\]\[data-tone="board"\]\[data-appearance="dark"\]/
  )
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-board.css"],
    "./dist/styles/theme-board.css"
  )
  // Extras: the 16px dot grid, capsule buttons, and the presence hues
  // in rank order. The tone borrows a design language only — no brand
  // word, logo or original product marks ship in the file.
  assert.match(
    boardCss,
    /@scope \(\[data-theme-components\]\[data-tone="board"\]\)/
  )
  assert.match(boardCss, /background-size: 16px 16px;/)
  assert.match(boardCss, /--board-purple: #874fff;/)
  assert.doesNotMatch(boardCss, /figma/i)
})

test("the paper tone carries the warm paper and blue tokens", () => {
  const paperCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-paper.css", import.meta.url),
    "utf8"
  )
  const paperBlock = paperCss.match(
    /\[data-sink-theme\]\[data-tone="paper"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#f4f1eb"],
    ["--tile-surface", "#fffdf9"],
    ["--tile-surface-2", "#ebe6dc"],
    ["--tile-ink", "#211d18"],
    ["--tile-rule", "#e5ded2"],
    ["--tile-accent", "#1d4ed8"],
    ["--tile-accent-hover", "#1e40af"],
    ["--tile-accent-tint", "#e8eefc"],
    ["--tile-accent-ink", "#ffffff"],
  ]) {
    assert.match(paperBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(
    paperCss,
    /\[data-sink-theme\]\[data-tone="paper"\]\[data-appearance="dark"\]/
  )
  const paperDarkBlock = paperCss.match(
    /\[data-sink-theme\]\[data-tone="paper"\]\[data-appearance="dark"\] \{([\s\S]*?)\n\}/
  )[1]
  for (const [token, value] of [
    ["--tile-bg", "#1a1713"],
    ["--tile-surface", "#211d18"],
    ["--tile-surface-raised", "#29241e"],
    ["--tile-surface-2", "#322b23"],
    ["--tile-ink", "#f4f1eb"],
    ["--tile-accent", "#60a5fa"],
    ["--tile-accent-hover", "#93c5fd"],
    ["--tile-accent-ink", "#1a1713"],
    ["--tile-danger", "#ff8a75"],
    ["--tile-control-track", "#3a342b"],
  ]) {
    assert.match(paperDarkBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(paperDarkBlock, /color-scheme: dark;/)
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-paper.css"],
    "./dist/styles/theme-paper.css"
  )
  // The dark palette is held to the same contrast bar as the light
  // palettes above (the light blue #1d4ed8 would fail the ring checks).
  const darkTokens = { ...readTokens(paperBlock), ...readTokens(paperDarkBlock) }
  for (const [label, foreground, background, minimum] of [
    ["primary text", darkTokens["accent-ink"], darkTokens.accent, 4.5],
    [
      "primary text on hover",
      darkTokens["accent-ink"],
      darkTokens["accent-hover"],
      4.5,
    ],
    ["body text", darkTokens.ink, darkTokens.bg, 4.5],
    ["secondary text", darkTokens["ink-2"], darkTokens.bg, 4.5],
    ["danger text", darkTokens.danger, darkTokens.surface, 4.5],
    ["control edge", darkTokens["control-border"], darkTokens.surface, 3],
    [
      "control hover edge",
      darkTokens["border-strong"],
      darkTokens.surface,
      3,
    ],
    ["focus ring", darkTokens.accent, darkTokens.bg, 3],
  ]) {
    const ratio = contrast(foreground, background)
    assert.ok(
      ratio >= minimum,
      `paper dark: ${label} contrast ${ratio.toFixed(2)} is below ${minimum}:1`
    )
  }
})

test("the klein tone carries the white paper and Klein blue tokens", () => {
  const kleinCss = readFileSync(
    new URL("../packages/ui/src/styles/theme-klein.css", import.meta.url),
    "utf8"
  )
  const kleinBlock = kleinCss.match(
    /\[data-sink-theme\]\[data-tone="klein"\] \{([\s\S]*?)\n\}/
  )[1]

  for (const [token, value] of [
    ["--tile-bg", "#ffffff"],
    ["--tile-surface", "#ffffff"],
    ["--tile-surface-2", "#eef1f9"],
    ["--tile-ink", "#10162b"],
    ["--tile-rule", "#e7eaf2"],
    ["--tile-accent", "#002fa7"],
    ["--tile-accent-hover", "#00227c"],
    ["--tile-accent-tint", "#e7ecfb"],
    ["--tile-accent-ink", "#ffffff"],
  ]) {
    assert.match(kleinBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(
    kleinCss,
    /\[data-sink-theme\]\[data-tone="klein"\]\[data-appearance="dark"\]/
  )
  const kleinDarkBlock = kleinCss.match(
    /\[data-sink-theme\]\[data-tone="klein"\]\[data-appearance="dark"\] \{([\s\S]*?)\n\}/
  )[1]
  for (const [token, value] of [
    ["--tile-bg", "#0a0e1a"],
    ["--tile-surface", "#11172b"],
    ["--tile-surface-raised", "#182139"],
    ["--tile-surface-2", "#202b45"],
    ["--tile-ink", "#e9edf9"],
    ["--tile-accent", "#5b7fff"],
    ["--tile-accent-hover", "#7d95ff"],
    ["--tile-accent-ink", "#0a0e1a"],
    ["--tile-danger", "#ff8a75"],
    ["--tile-control-track", "#26304c"],
  ]) {
    assert.match(kleinDarkBlock, new RegExp(`${token}: ${value};`))
  }
  assert.match(kleinDarkBlock, /color-scheme: dark;/)
  const packageJson = JSON.parse(
    readFileSync(new URL("../packages/ui/package.json", import.meta.url), "utf8")
  )
  assert.equal(
    packageJson.exports["./theme-klein.css"],
    "./dist/styles/theme-klein.css"
  )
  // The dark palette is held to the same contrast bar as the light
  // palettes above (pure Klein #002fa7 would fail the ring checks).
  const darkTokens = { ...readTokens(kleinBlock), ...readTokens(kleinDarkBlock) }
  for (const [label, foreground, background, minimum] of [
    ["primary text", darkTokens["accent-ink"], darkTokens.accent, 4.5],
    [
      "primary text on hover",
      darkTokens["accent-ink"],
      darkTokens["accent-hover"],
      4.5,
    ],
    ["body text", darkTokens.ink, darkTokens.bg, 4.5],
    ["secondary text", darkTokens["ink-2"], darkTokens.bg, 4.5],
    ["danger text", darkTokens.danger, darkTokens.surface, 4.5],
    ["control edge", darkTokens["control-border"], darkTokens.surface, 3],
    [
      "control hover edge",
      darkTokens["border-strong"],
      darkTokens.surface,
      3,
    ],
    ["focus ring", darkTokens.accent, darkTokens.bg, 3],
  ]) {
    const ratio = contrast(foreground, background)
    assert.ok(
      ratio >= minimum,
      `klein dark: ${label} contrast ${ratio.toFixed(2)} is below ${minimum}:1`
    )
  }
})

test("the theme exposes ui-sdk tokens and the Arc shape scale", () => {
  for (const token of [
    "--ui-background",
    "--ui-foreground",
    "--ui-input",
    "--ui-primary",
    "--ui-ring",
    "--ui-overlay",
    "--ui-font-sans",
  ]) {
    assert.match(themeCss, new RegExp(`${token}:`))
  }

  assert.match(themeCss, /--radius-control: 1\.125rem;/)
  assert.match(themeCss, /--radius-surface: 2\.125rem;/)
  assert.match(themeCss, /prefers-reduced-motion: reduce/)
})

test("ButtonGroup keeps native group semantics and each button's state", () => {
  const markup = renderToStaticMarkup(
    React.createElement(
      ButtonGroup,
      { "aria-label": "History", orientation: "vertical", dir: "rtl" },
      React.createElement(ThemeButton, { disabled: true }, "Undo"),
      React.createElement(ThemeButton, { variant: "secondary" }, "Redo")
    )
  )

  assert.match(markup, /role="group"/)
  assert.match(markup, /aria-label="History"/)
  assert.match(markup, /data-orientation="vertical"/)
  assert.match(markup, /dir="rtl"/)
  assert.match(markup, /disabled=""/)
  assert.equal((markup.match(/data-sink-button=""/g) ?? []).length, 2)
})

test("ButtonGroup defaults to a horizontal group", () => {
  const markup = renderToStaticMarkup(
    React.createElement(ButtonGroup, { "aria-label": "Actions" })
  )

  assert.match(markup, /data-orientation="horizontal"/)
})

test("the package exposes reusable application components", () => {
  for (const name of [
    "Input",
    "Search",
    "SearchField",
    "Textarea",
    "Field",
    "FieldLabel",
    "Select",
    "SelectTrigger",
    "SelectItem",
    "Checkbox",
    "Tabs",
    "Menu",
    "Drawer",
    "BottomSheet",
    "Dialog",
    "AlertDialog",
    "Popover",
    "Switch",
    "Progress",
    "Toast",
    "createToaster",
  ]) {
    assert.ok(moduleExports[name], `${name} is missing from the package entry`)
  }
  const markup = renderToStaticMarkup(
    React.createElement(ThemeRoot, null, "Workspace")
  )
  assert.match(markup, /data-theme-components=""/)
})

test("Search renders a native search field with icon and clear button", () => {
  assert.equal(moduleExports.SearchField, moduleExports.Search)
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.Search, {
      label: "Search projects",
      placeholder: "Search projects and docs…",
      defaultValue: "design tokens",
    })
  )
  assert.match(html, /data-search=""/)
  assert.match(html, /data-slot="search-icon"/)
  assert.match(html, /type="search"/)
  assert.match(html, /placeholder="Search projects and docs…"/)
  assert.match(html, /value="design tokens"/)
  /* The ui-sdk clear part only mounts once the group syncs a filled
     value after hydration, so SSR shows the reserved slot instead. */
  assert.match(html, /data-slot="search-clear-slot"/)
  assert.match(html, />Search projects</)

  const hidden = renderToStaticMarkup(
    React.createElement(moduleExports.Search, {
      "aria-label": "Search",
      clearable: false,
      defaultValue: "design tokens",
    })
  )
  assert.match(hidden, /type="search"/)
  assert.doesNotMatch(hidden, /search-clear-slot/)
  assert.doesNotMatch(hidden, /data-slot="input-clear"/)
})

test("the theme drawer and bottom sheet keep their default directions", () => {
  const { Drawer, BottomSheet, DrawerContent, DrawerTitle } = moduleExports
  for (const [Root, side] of [
    [Drawer, "right"],
    [BottomSheet, "bottom"],
  ]) {
    const markup = renderToStaticMarkup(
      React.createElement(
        Root,
        { defaultOpen: true },
        React.createElement(
          DrawerContent,
          null,
          React.createElement(DrawerTitle, null, "Project details")
        )
      )
    )
    assert.match(markup, new RegExp(`data-side="${side}"`))
    assert.match(markup, /role="dialog"/)
  }
})

test("the admin demo only composes the public theme components and stylesheet", () => {
  const source = readFileSync(
    new URL("../demos/admin-demo.tsx", import.meta.url),
    "utf8"
  )
  const ast = ts.createSourceFile(
    "admin-demo.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const imports = ast.statements
    .filter(ts.isImportDeclaration)
    .map((statement) => statement.moduleSpecifier.text)
  assert.ok(imports.includes("@oncesaid/ui"))
  assert.ok(imports.includes("@oncesaid/ui/components.css"))
  assert.equal(
    imports.some((name) => name.startsWith("@ui-sdk/")),
    false
  )
  // The notifications panel and the demo-local layout helpers are
  // demo-local composites with their own stylesheets, and the shell comes
  // from @oncesaid/filter-bar; everything else must stay on library
  // components and styles.
  assert.deepEqual(
    imports.filter((name) => name.endsWith(".css")),
    [
      "@oncesaid/ui/components.css",
      "@oncesaid/filter-bar/styles.css",
      "./layout.css",
      "./admin-notifications.css",
      "./admin-spec-overlay.css",
    ]
  )
  function visit(node) {
    if (ts.isJsxAttribute(node)) {
      assert.notEqual(
        node.name.text,
        "style",
        "The demo must use library defaults without style overrides"
      )
      if (node.name.text === "className") {
        const text = node.initializer?.getText() ?? ""
        assert.ok(
          text.includes("admin-notifications") || text.includes("is-active"),
          "className is only allowed in the notifications panel"
        )
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(ast)
})

test("the demos import their components from the package entry", () => {
  const demoDir = new URL("../demos/", import.meta.url)
  const walk = (directory) =>
    readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? walk(new URL(`${entry.name}/`, directory))
        : /\.(tsx|ts)$/.test(entry.name)
          ? [new URL(entry.name, directory)]
          : []
    )
  const files = walk(demoDir)
  for (const file of files) {
    const name = path.relative(demoDir.pathname, file.pathname)
    const source = readFileSync(file, "utf8")
    const ast = ts.createSourceFile(
      name,
      source,
      ts.ScriptTarget.Latest,
      true,
      name.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    )
    const imports = ast.statements
      .filter(ts.isImportDeclaration)
      .map((statement) => statement.moduleSpecifier.text)
    assert.equal(
      imports.some((specifier) => specifier.startsWith("@ui-sdk/")),
      false,
      `${name} must import from @oncesaid/ui instead of ui-sdk`
    )
  }
})

test("ToggleGroup keeps both the icon and visible label in each option", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.ToggleGroup, {
      "aria-label": "Text formatting",
      multiple: true,
      defaultValue: ["bold"],
      items: [
        {
          value: "bold",
          label: "Bold",
          icon: React.createElement("svg", { "data-test-icon": "bold" }),
        },
        {
          value: "italic",
          ariaLabel: "Italic",
          icon: React.createElement("svg", { "data-test-icon": "italic" }),
        },
        { value: "underline", label: "Underline", disabled: true },
      ],
    }),
  );
  assert.match(html, /data-test-icon="bold"/);
  assert.match(html, />Bold<\/span>/);
  assert.match(html, /aria-label="Italic"/);
  assert.match(html, />Underline<\/span>/);
  assert.match(html, /aria-pressed="true"/);
});

test("Pagination preserves current-page and disabled navigation semantics before hydration", () => {
  const html = renderToStaticMarkup(React.createElement(moduleExports.Pagination, {
    pageCount: 10,
    defaultPage: 1,
  }))
  assert.equal([...html.matchAll(/aria-current="page"/g)].length, 1)
  assert.match(html, /data-slot="pagination-mark"[^>]*role="presentation"[^>]*aria-hidden="true"/)
  assert.match(html, /data-slot="pagination-previous"[^>]*aria-disabled="true"|aria-disabled="true"[^>]*data-slot="pagination-previous"/)
  assert.doesNotMatch(html, /data-mark-ready/)
})

test("Tree data rendering preserves links, disabled items and checkable rows", () => {
  const html = renderToStaticMarkup(React.createElement(moduleExports.Tree, {
    "aria-label": "Files",
    checkable: true,
    defaultExpanded: ["src"],
    items: [
      { value: "src", label: "src", children: [{ value: "index.ts", label: "index.ts", disabled: true }] },
      { value: "readme", label: "README", href: "#readme" },
    ],
  }))
  assert.match(html, /href="#readme"/)
  assert.match(html, /data-slot="tree-indicator"/)
  assert.match(html, /data-slot="tree-checkbox"/)
  assert.match(html, /aria-disabled="true"/)
  assert.match(html, /index\.ts/)
})


test("Collapsible keeps function children and their open state in the default composition", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      moduleExports.Collapsible,
      { trigger: "Show details", defaultOpen: true },
      ({ open }) => React.createElement("span", null, open ? "Expanded details" : "Collapsed details")
    )
  )
  assert.match(html, /Expanded details/)
  assert.doesNotMatch(html, /Collapsed details/)
  assert.match(html, /aria-expanded="true"/)
})

test("Progress preserves custom value labels and optional readouts", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.Progress, {
      value: 60,
      label: "Upload",
      getValueLabel: () => "3 of 5 files"
    })
  )
  assert.match(html, /3 of 5 files/)
  assert.match(html, /aria-valuenow="60"/)
  const hidden = renderToStaticMarkup(
    React.createElement(moduleExports.Progress, { value: 100, showValue: false })
  )
  assert.doesNotMatch(hidden, /data-slot="progress-value"/)
  assert.match(hidden, /aria-valuenow="100"/)
})


test("Slider keeps formatted text and native input semantics with rolling readouts", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.Slider, {
      label: "Volume",
      defaultValue: 44,
      showValue: true,
      format: (value) => `${value} dB`
    })
  )
  assert.match(html, /data-slot="rolling-text">44 dB/)
  assert.match(html, /data-slot="slider-thumb-input"/)
  assert.match(html, /type="range"/)
  assert.match(html, /value="44"/)
  assert.match(html, /data-slot="rolling-column" aria-hidden="true"/)
  const localized = renderToStaticMarkup(
    React.createElement(moduleExports.Slider, {
      defaultValue: 44,
      showValue: true,
      format: () => "٤٤ ديسيبل"
    })
  )
  assert.match(localized, /data-slot="rolling-static">٤٤ ديسيبل/)
  assert.doesNotMatch(localized, /data-slot="rolling-column"/)
})

test("SortableDataTable renders sorted rows, sort semantics and the empty state", () => {
  const columns = [
    { key: "name", label: "Project" },
    { key: "progress", label: "Progress", align: "end", render: (value) => `${value}%` },
    { key: "due", label: "Due", sortable: false, fixed: "end" },
  ]
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.SortableDataTable, {
      caption: "Projects",
      rows: [
        { id: "p2", name: "Beta", progress: 45, due: "Jan 09" },
        { id: "p1", name: "Alpha", progress: 72, due: "Dec 18" },
        { id: "p3", name: "Gamma", progress: 100, due: "Nov 28" },
      ],
      columns,
      rowKey: "id",
      defaultSort: { key: "progress", direction: "desc" },
    })
  )
  assert.match(html, /data-slot="sortable-data-table"/)
  assert.match(html, /aria-sort="descending"/)
  assert.equal([...html.matchAll(/aria-sort=/g)].length, 2)
  assert.ok(html.indexOf("Gamma") < html.indexOf("Alpha"))
  assert.ok(html.indexOf("Alpha") < html.indexOf("Beta"))
  assert.match(html, /100%/)
  assert.match(html, /data-numeric="true"/)
  assert.equal([...html.matchAll(/data-align="end"/g)].length, 4)
  assert.equal([...html.matchAll(/data-fixed="end"/g)].length, 4)

  const empty = renderToStaticMarkup(
    React.createElement(moduleExports.SortableDataTable, {
      rows: [],
      columns,
      rowKey: "id",
      emptyMessage: "No projects yet",
    })
  )
  assert.match(empty, /No projects yet/)
  assert.doesNotMatch(empty, /data-table-footer/)
})

test("SortableDataTable selection keeps footer count and clear action", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.SortableDataTable, {
      rows: [
        { id: "p1", name: "Alpha", progress: 72 },
        { id: "p2", name: "Beta", progress: 45 },
      ],
      columns: [{ key: "name", label: "Project" }],
      rowKey: "id",
      selectable: true,
      defaultSelectedKeys: ["p2"],
      disabledKeys: ["p2"],
      itemName: { one: "project", other: "projects" },
    })
  )
  assert.match(html, /aria-label="Select all rows"/)
  assert.match(html, /aria-label="Select Beta"/)
  assert.match(html, /data-selected="true"/)
  assert.match(html, /data-disabled="true"/)
  assert.match(html, /disabled=""/)
  assert.match(html, /data-slot="data-table-clear"/)
  assert.match(html, />Clear selection<\/button>/)
  assert.match(html, /1<!-- --> <!-- -->selected|>1 selected</)
})

test("DatePicker time mode normalizes plain dates and renders the time readout and form value", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.DatePicker, {
      label: "Appointment",
      granularity: "second",
      name: "appointmentAt",
      defaultValue: "2026-12-15",
      defaultMonth: "2026-12",
    })
  )
  assert.match(html, /data-granularity="second"/)
  assert.match(html, /data-slot="date-picker-time-value">00:00:00</)
  assert.match(
    html,
    /data-slot="date-picker-hidden-input"[^>]*name="appointmentAt"[^>]*value="2026-12-15T00:00:00"/
  )
})

test("DateRangePicker time mode keeps named end values and minute precision", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.DateRangePicker, {
      granularity: "minute",
      startName: "fromAt",
      endName: "toAt",
      defaultValue: ["2026-12-15T09:00:30", "2026-12-15T17:30:59"],
    })
  )
  assert.match(html, /data-granularity="minute"/)
  assert.match(html, /data-slot="date-picker-time-value">09:00</)
  assert.match(html, /data-slot="date-picker-time-value">17:30</)
  assert.match(
    html,
    /data-slot="date-picker-hidden-input"[^>]*name="fromAt"[^>]*value="2026-12-15T09:00"/
  )
  assert.match(
    html,
    /data-slot="date-picker-hidden-input"[^>]*name="toAt"[^>]*value="2026-12-15T17:30"/
  )
})

test("DatePicker day mode keeps the date-only rendering", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.DatePicker, {
      defaultValue: "2026-12-15",
      defaultMonth: "2026-12",
    })
  )
  assert.doesNotMatch(html, /data-granularity/)
  assert.doesNotMatch(html, /data-slot="date-picker-time-value"/)
})

test("DateRangePicker forwards granularity to DatePicker", () => {
  const html = renderToStaticMarkup(
    React.createElement(moduleExports.DateRangePicker, {
      granularity: "second",
      defaultValue: ["2026-12-15T09:00:00", "2026-12-15T17:30:00"],
    })
  )
  assert.match(html, /data-granularity="second"/)
  assert.match(html, /data-slot="date-picker-time-value">09:00:00</)
  assert.match(html, /data-slot="date-picker-time-value">17:30:00</)
})

test("Alert renders tone, role, description, actions and dismiss semantics", () => {
  const danger = renderToStaticMarkup(
    React.createElement(
      Alert,
      {
        tone: "danger",
        title: "Could not load",
        onDismiss: () => {},
        dismissLabel: "Dismiss alert",
        actions: React.createElement("button", null, "Retry"),
      },
      "Check your connection and try again."
    )
  )
  assert.match(danger, /data-slot="alert"/)
  assert.match(danger, /data-tone="danger"/)
  assert.match(danger, /role="alert"/)
  assert.match(danger, /data-slot="alert-title"/)
  assert.match(danger, /data-slot="alert-description"/)
  assert.match(danger, /data-slot="alert-actions"/)
  assert.match(danger, /aria-label="Dismiss alert"/)
  assert.match(danger, />Retry</)

  const info = renderToStaticMarkup(
    React.createElement(Alert, { tone: "info", title: "Saved" })
  )
  assert.match(info, /data-tone="info"/)
  assert.match(info, /role="status"/)
  assert.doesNotMatch(info, /data-slot="alert-actions"/)
  assert.doesNotMatch(info, /data-slot="alert-dismiss"/)
})
