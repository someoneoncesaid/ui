import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const reference = JSON.parse(
  fs.readFileSync(
    new URL("./fixtures/arc-palettes.json", import.meta.url),
    "utf8"
  )
)

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-palette-"))
fs.mkdirSync("shots", { recursive: true })
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" }
)
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let socket
let sessionId
let nextId = 0
const pending = new Map()
const browserErrors = []

async function waitFor(check, label, timeout = 15000) {
  const started = Date.now()
  let last
  while (Date.now() - started < timeout) {
    try {
      const value = await check()
      if (value) return value
    } catch (error) {
      last = error
    }
    await pause(80)
  }
  throw new Error(
    `Timed out waiting for ${label}${last ? `: ${last.message}` : ""}`
  )
}

function send(method, params = {}, targetSession = sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++nextId
    pending.set(id, { resolve, reject })
    socket.send(
      JSON.stringify({
        id,
        method,
        params,
        ...(targetSession ? { sessionId: targetSession } : {}),
      })
    )
  })
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  if (result.exceptionDetails)
    throw new Error(
      result.exceptionDetails.exception?.description ?? "Evaluation failed"
    )
  return result.result.value
}

try {
  const endpoint = await waitFor(() => {
    const file = path.join(profile, "DevToolsActivePort")
    if (!fs.existsSync(file)) return null
    const [port, browserPath] = fs.readFileSync(file, "utf8").trim().split("\n")
    return { port, browserPath }
  }, "Chrome")
  socket = new WebSocket(
    `ws://127.0.0.1:${endpoint.port}${endpoint.browserPath}`
  )
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true })
    socket.addEventListener("error", reject, { once: true })
  })
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data)
    if (message.id) {
      const request = pending.get(message.id)
      if (!request) return
      pending.delete(message.id)
      if (message.error) request.reject(new Error(message.error.message))
      else request.resolve(message.result)
    }
    if (message.method === "Runtime.exceptionThrown")
      browserErrors.push(
        message.params.exceptionDetails.exception?.description ??
          message.params.exceptionDetails.text
      )
    if (
      message.method === "Runtime.consoleAPICalled" &&
      message.params.type === "error"
    )
      browserErrors.push(
        message.params.args
          .map((argument) => argument.value ?? argument.description)
          .join(" ")
      )
  })
  const { targetId } = await send(
    "Target.createTarget",
    { url: "about:blank" },
    null
  )
  sessionId = (
    await send("Target.attachToTarget", { targetId, flatten: true }, null)
  ).sessionId
  await send("Page.enable")
  await send("Runtime.enable")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send("Page.navigate", { url: new URL("components/switch", url).href })
  await waitFor(
    () => evaluate('!!document.querySelector("[data-slot=switch-thumb]")'),
    "Switch"
  )
  const roles = {
    "tile-bg": "background",
    "tile-surface": "surface",
    "tile-surface-raised": "surface-raised",
    "tile-surface-2": "surface-muted",
    "tile-ink": "foreground",
    "tile-ink-2": "text-secondary",
    "tile-ink-3": "text-muted",
    "tile-border": "border",
    "tile-rule": "border-subtle",
    "tile-control-border": "border-strong",
    "tile-accent": "accent",
    "tile-accent-hover": "accent-strong",
    "tile-accent-tint": "accent-subtle",
    "tile-accent-ink": "accent-foreground",
    "tile-danger": "danger",
    "tile-success": "success",
    "tile-warning": "warning",
    "tile-selection-fill": "control-on",
    "tile-selection-glyph": "control-glyph",
    "tile-control-track": "control-track",
    "tile-control-track-hover": "control-track-hover",
    "tile-control-thumb": "control-thumb",
    "tile-control-thumb-on": "control-thumb-on",
  }
  for (const appearance of ["light", "dark"]) {
    const pairs = await evaluate(`(() => {
      const card = document.querySelector('[data-sink-theme]')
      card.dataset.appearance = ${JSON.stringify(appearance)}
      const reference = document.createElement('div')
      reference.style.display = 'none'
      for (const [key, value] of Object.entries(${JSON.stringify(reference.light)})) reference.style.setProperty(key, value)
      for (const [key, value] of Object.entries(${JSON.stringify(appearance === "dark" ? reference.dark : {})})) reference.style.setProperty(key, value)
      document.body.append(reference)
      const actual = document.createElement('span')
      actual.style.transition = 'none'
      card.append(actual)
      const expected = document.createElement('span')
      reference.append(expected)
      const pairs = Object.entries(${JSON.stringify(roles)}).map(([alias, role]) => {
        actual.style.backgroundColor = 'var(--' + alias + ')'
        expected.style.backgroundColor = 'var(--' + role + ')'
        return [alias, getComputedStyle(actual).backgroundColor, getComputedStyle(expected).backgroundColor]
      })
      actual.remove(); reference.remove()
      return pairs
    })()`)
    for (const [role, actual, expected] of pairs)
      assert.equal(actual, expected, appearance + ": " + role)
    await evaluate('document.querySelector("[data-slot=switch]").click()')
    await pause(650)
    const thumb = await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch-thumb]")).backgroundColor'
    )
    const track = await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch]"), "::after").backgroundColor'
    )
    assert.notEqual(
      thumb,
      track,
      "selected thumb must remain distinct from track"
    )
    if (appearance === "light")
      await evaluate('document.querySelector("[data-slot=switch]").click()')
  }
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-color-scheme", value: "dark" }],
  })
  await evaluate(
    'document.querySelector("[data-sink-theme]").removeAttribute("data-appearance")'
  )
  const automatic = await evaluate(
    'getComputedStyle(document.querySelector("[data-sink-theme]")).colorScheme'
  )
  assert.equal(automatic, "dark")
  assert.deepEqual(browserErrors, [])
  console.log(
    "Arc palette: 23 role colors match the source fixture in light/dark; selected switch contrast and system dark mode passed."
  )
} finally {
  const stopped = new Promise((resolve) => {
    if (chrome.exitCode !== null || chrome.signalCode !== null) resolve()
    else chrome.once("exit", resolve)
  })
  try {
    await send("Browser.close", {}, null)
  } catch {
    chrome.kill("SIGTERM")
  }
  socket?.close()
  await Promise.race([stopped, pause(3000)])
  if (chrome.exitCode === null && chrome.signalCode === null)
    chrome.kill("SIGTERM")
  await stopped
  fs.rmSync(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  })
}
