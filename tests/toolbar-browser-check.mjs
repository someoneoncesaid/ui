import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const url = process.env.THEME_TEST_URL
if (!url) throw new Error("Set THEME_TEST_URL to the running Rspress site")
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-toolbar-"))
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
    "about:blank"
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
        ...(targetSession ? { sessionId: targetSession } : {})
      })
    )
  })
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true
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
  await send("Target.activateTarget", { targetId }, null)
  await send("Page.enable")
  await send("Runtime.enable")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  })
  async function open(name, selector) {
    await send("Page.navigate", {
      url: new URL(`preview?demo=${name}`, url).href
    })
    await waitFor(
      () => evaluate(`!!document.querySelector(${JSON.stringify(selector)})`),
      name
    )
  }
  async function check(selector, expected) {
    const actual = await evaluate(
      `(() => { const css = getComputedStyle(document.querySelector(${JSON.stringify(selector)})); return Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map(key => [key, css[key]])); })()`
    )
    assert.deepEqual(actual, expected, selector)
  }
  async function key(key, code, windowsVirtualKeyCode) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key,
        code,
        windowsVirtualKeyCode,
        ...(type === "keyDown" && key === "Enter" ? { text: "\r" } : {})
      })
  }
  await open("toolbar", '[data-slot="toolbar"]')
  await pause(400)
  const formatting = '[data-slot="toolbar"][aria-label="Formatting"]'
  const bold = `${formatting} [aria-label="Bold"]`
  const italic = `${formatting} [aria-label="Italic"]`
  await check(formatting, {
    borderRadius: "18px",
    borderTopWidth: "1px",
    paddingTop: "3px",
    gap: "2px",
    boxShadow: "none"
  })
  await check(bold, {
    width: "36px",
    height: "36px",
    borderTopWidth: "0px",
    boxShadow: "none"
  })
  await check(
    '[data-slot="toolbar"][aria-label="Document actions"] [data-slot="toolbar-button"]',
    { fontSize: "14px", fontWeight: "500", height: "36px" }
  )
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(bold)}).getAttribute('aria-pressed')`
    ),
    "true"
  )
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector(${JSON.stringify(bold)}),'::before').opacity`
    ),
    "1"
  )
  await evaluate(`document.querySelector(${JSON.stringify(bold)}).focus()`)
  await key("ArrowRight", "ArrowRight", 39)
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelector(${JSON.stringify(italic)})`
    ),
    true
  )
  await key("Enter", "Enter", 13)
  await pause(400)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(italic)}).getAttribute('aria-pressed')`
    ),
    "true"
  )
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector(${JSON.stringify(italic)}),'::before').opacity`
    ),
    "1"
  )
  await key("End", "End", 35)
  assert.equal(
    await evaluate(`document.activeElement.getAttribute('aria-label')`),
    "Insert link"
  )
  await key("Home", "Home", 36)
  assert.equal(
    await evaluate(`document.activeElement.getAttribute('aria-label')`),
    "Bold"
  )
  const disabled =
    '[data-slot="toolbar"][aria-label="Document actions"] [data-slot="toolbar-button"][data-disabled]'
  await check(disabled, { opacity: "0.45", cursor: "not-allowed" })
  const point = await evaluate(
    `(() => {const rect=document.querySelector(${JSON.stringify(italic)}).getBoundingClientRect();return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...point,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await pause(130)
  const pressed = await evaluate(
    `getComputedStyle(document.querySelector(${JSON.stringify(italic)} + ' [data-slot="toggle-icon"]')).transform`
  )
  assert.match(pressed, /matrix\(0\.92/)
  await check(italic, { scale: "none" })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...point,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await pause(400)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(italic)}).getAttribute('aria-pressed')`
    ),
    "false"
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await pause(200)
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth <= innerWidth`),
    true
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector(${JSON.stringify(bold)}),'::before').transitionDuration`
    ),
    "0s"
  )
  const lightFill = await evaluate(
    `getComputedStyle(document.querySelector(${JSON.stringify(bold)}),'::before').backgroundColor`
  )
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: "dark" }
    ]
  })
  await pause(200)
  const darkFill = await evaluate(
    `getComputedStyle(document.querySelector(${JSON.stringify(bold)}),'::before').backgroundColor`
  )
  assert.notEqual(darkFill, lightFill)
  await check(bold, { backgroundColor: "rgba(0, 0, 0, 0)" })
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-toolbar-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Toolbar: frame/buttons/type metrics, pressed fill, arrows/Home/End, toggle activation, content-only press, disabled, narrow layout and reduced motion passed."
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
    retryDelay: 100
  })
}
