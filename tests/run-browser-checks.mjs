import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

/**
 * Runs the browser checks in `tests/`.
 *
 *   node tests/run-browser-checks.mjs             # every suite
 *   node tests/run-browser-checks.mjs popups      # one suite
 *   node tests/run-browser-checks.mjs popups palette
 *   node tests/run-browser-checks.mjs --list
 *
 * Suites read `THEME_TEST_URL`, so point that at a running docs site before
 * running them.
 */

const testsDir = path.dirname(fileURLToPath(import.meta.url))
const SUFFIX = "-browser-check.mjs"

const suites = new Map([
  ["base", path.join(testsDir, "browser-check.mjs")],
])

for (const file of fs.readdirSync(testsDir).sort()) {
  if (!file.endsWith(SUFFIX)) continue
  suites.set(file.slice(0, -SUFFIX.length), path.join(testsDir, file))
}

const args = process.argv.slice(2)

if (args.includes("--list") || args.includes("-l")) {
  console.log("可用浏览器检查套件：")
  for (const name of [...suites.keys()].sort()) console.log(`  ${name}`)
  process.exit(0)
}

const requested = args.filter((arg) => !arg.startsWith("-"))
const names = requested.length ? requested : [...suites.keys()]
const unknown = names.filter((name) => !suites.has(name))

if (unknown.length) {
  console.error(`未知套件：${unknown.join(", ")}`)
  console.error(`可用套件：${[...suites.keys()].sort().join(", ")}`)
  process.exit(1)
}

const failures = []

for (const name of names) {
  console.log(`\n▶ ${name}`)
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [suites.get(name)], {
      stdio: "inherit",
      env: process.env,
    })
    child.on("error", () => resolve(1))
    child.on("exit", (exitCode, signal) =>
      resolve(exitCode ?? (signal ? 1 : 0))
    )
  })
  if (code !== 0) failures.push(name)
}

if (failures.length) {
  console.error(`\n失败套件：${failures.join(", ")}`)
  process.exit(1)
}

console.log(`\n全部 ${names.length} 个套件通过`)
