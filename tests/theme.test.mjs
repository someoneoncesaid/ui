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

const { ThemeRoot, ThemeButton, ButtonGroup } = moduleExports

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
  ...["paper", "ink", "klein", "apple", "field", "canvas"].map((tone) =>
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
    "canvas",
    "field",
    "ink",
    "klein",
    "paper",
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
  assert.doesNotMatch(componentsCss, /theme-(paper|ink|klein|apple|field|canvas)\.css/)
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
