import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const themeCss = readFileSync(
  new URL("../src/theme.css", import.meta.url),
  "utf8"
)
const sourcePath = new URL("../src/index.tsx", import.meta.url).pathname
const source = readFileSync(sourcePath, "utf8")
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX,
  },
}).outputText

const sourceRequire = createRequire(sourcePath)
const module = { exports: {} }
const load = new Function("require", "module", "exports", compiled)
load(
  (id) => (id === "./theme.css" ? {} : sourceRequire(id)),
  module,
  module.exports
)

const { ThemeCard, ThemeButton, ButtonGroup } = module.exports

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
const toneBlocks = Object.fromEntries(
  [
    ...themeCss.matchAll(
      /\[data-sink-theme\]\[data-tone="([^"]+)"\] \{([\s\S]*?)\n\}/g
    ),
  ].map((match) => [match[1], readTokens(match[2])])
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

test("ThemeCard renders its tone, appearance and native props", () => {
  const markup = renderToStaticMarkup(
    React.createElement(ThemeCard, {
      tone: "paper",
      appearance: "dark",
      className: "custom-card",
      "aria-label": "Project theme",
    })
  )

  assert.match(markup, /data-sink-theme=""/)
  assert.match(markup, /data-tone="paper"/)
  assert.match(markup, /data-appearance="dark"/)
  assert.match(markup, /class="custom-card"/)
  assert.match(markup, /aria-label="Project theme"/)
})

test("ThemeCard defaults to white without forcing an appearance", () => {
  const markup = renderToStaticMarkup(React.createElement(ThemeCard))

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
    "blueprint",
    "butter",
    "ink",
    "paper",
    "sage",
    "signal",
    "sky",
    "white",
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

    for (const [label, foreground, background, minimum] of checks) {
      const ratio = contrast(foreground, background)
      assert.ok(
        ratio >= minimum,
        `${tone}: ${label} contrast ${ratio.toFixed(2)} is below ${minimum}:1`
      )
    }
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
    assert.ok(module.exports[name], `${name} is missing from the package entry`)
  }
  const markup = renderToStaticMarkup(
    React.createElement(ThemeCard, null, "Workspace")
  )
  assert.match(markup, /data-theme-components=""/)
})

test("the theme drawer and bottom sheet keep their default directions", () => {
  const { Drawer, BottomSheet, DrawerContent, DrawerTitle } = module.exports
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
    new URL("../src/admin-demo.tsx", import.meta.url),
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
  assert.ok(imports.includes("vercel-ui-theme"))
  assert.ok(imports.includes("vercel-ui-theme/components.css"))
  assert.equal(
    imports.some((name) => name.startsWith("@ui-sdk/")),
    false
  )
  assert.deepEqual(
    imports.filter((name) => name.endsWith(".css")),
    ["vercel-ui-theme/components.css"]
  )
  function visit(node) {
    if (ts.isJsxAttribute(node))
      assert.ok(
        !["className", "style"].includes(node.name.text),
        "The demo must use library defaults without style overrides"
      )
    ts.forEachChild(node, visit)
  }
  visit(ast)
})
