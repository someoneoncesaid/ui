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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-color-"))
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
  await open("color-picker", '[data-slot="color-picker-area"]')
  await pause(400)
  await check('[data-slot="color-picker"]', {
    width: "304px",
    paddingTop: "14px",
    borderRadius: "26px",
    gap: "14px"
  })
  await check('[data-slot="color-picker-area"]', {
    height: "164px",
    borderRadius: "16px"
  })
  await check('[data-slot="color-picker-area-thumb"]', {
    width: "22px",
    height: "22px",
    borderTopWidth: "0px"
  })
  await check('[data-slot="color-picker-slider"]', { height: "14px" })
  await check('[data-slot="color-picker-field"]', {
    height: "40px",
    borderRadius: "14px"
  })
  await check('[data-slot="color-picker-input"]', {
    fontSize: "12px",
    boxShadow: "none"
  })
  await check('[data-slot="color-picker-swatch-item"]', {
    width: "30px",
    height: "30px",
    borderRadius: "50%"
  })
  const hue = '[data-slot="color-picker-slider-thumb"][data-channel="hue"]'
  const initialHue = await evaluate(
    `Number(document.querySelector(${JSON.stringify(hue)}).getAttribute('aria-valuenow'))`
  )
  await evaluate(`document.querySelector(${JSON.stringify(hue)}).focus()`)
  await key("ArrowRight", "ArrowRight", 39)
  assert(
    await evaluate(
      `Number(document.querySelector(${JSON.stringify(hue)}).getAttribute('aria-valuenow')) !== ${initialHue}`
    )
  )
  await evaluate(
    `document.querySelector('[data-slot="color-picker-swatch-item"]').focus()`
  )
  await key("ArrowRight", "ArrowRight", 39)
  await key("Enter", "Enter", 13)
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="color-picker-input"]').value.toLowerCase()`
    ),
    "#f97316"
  )
  await pause(650)
  await check('[data-slot="color-picker-swatch-item"][data-selected]', {
    paddingTop: "4.86px"
  })
  await evaluate(
    `(() => {const select=document.querySelector('select[aria-label="Format"]');select.value='srgb';select.dispatchEvent(new Event('change',{bubbles:true}));})()`
  )
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="color-picker-input"]').value.startsWith('rgb(')`
      ),
    "format changes without losing color"
  )
  const area = await evaluate(
    `(() => {const box=document.querySelector('[data-slot="color-picker-area"]').getBoundingClientRect();return {x:box.left+box.width*.3,y:box.top+box.height*.4};})()`
  )
  const before = await evaluate(
    `document.querySelector('[data-slot="color-picker-input"]').value`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...area })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...area,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await pause(650)
  assert(
    Math.abs(
      Number(
        await evaluate(
          `getComputedStyle(document.querySelector('[data-slot="color-picker-area-thumb"]')).scale`
        )
      ) - 1.2
    ) < 0.002
  )

  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: area.x + 30,
    y: area.y + 20,
    buttons: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: area.x + 30,
    y: area.y + 20,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  assert.notEqual(
    await evaluate(
      `document.querySelector('[data-slot="color-picker-input"]').value`
    ),
    before
  )
  await pause(650)
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('[data-slot="color-picker-area-thumb"]')).scale`
    ),
    "none"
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
  await check('[data-slot="color-picker-area-thumb"]', {
    transitionDuration: "0s"
  })
  const reducedArea = await evaluate(
    `(() => {const box=document.querySelector('[data-slot="color-picker-area"]').getBoundingClientRect();return {x:box.left+box.width*.5,y:box.top+box.height*.5};})()`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...reducedArea,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('[data-slot="color-picker-area-thumb"]')).scale`
    ),
    "none"
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...reducedArea,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await evaluate(
    `document.querySelector('[data-slot="color-picker-swatch-item"]').focus()`
  )
  await key("End", "End", 35)
  await pause(150)
  const swatchBounds = await evaluate(
    `(() => {const root=document.querySelector('[data-slot="color-picker-swatches"]').getBoundingClientRect();const last=[...document.querySelectorAll('[data-slot="color-picker-swatch-item"]')].at(-1).getBoundingClientRect();return {rootRight:root.right,lastRight:last.right,focused:document.activeElement === document.querySelector('[data-slot="color-picker-swatches"]').lastElementChild};})()`
  )
  assert(
    swatchBounds.focused &&
      swatchBounds.lastRight <= swatchBounds.rootRight + 1,
    `last preset scrolls into view without wrapping: ${JSON.stringify(swatchBounds)}`
  )
  const lightChecker = await evaluate(
    `getComputedStyle(document.querySelector('[data-slot="color-picker-slider"][data-channel="alpha"]')).backgroundImage`
  )
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: "dark" }
    ]
  })
  await pause(200)
  const darkChecker = await evaluate(
    `getComputedStyle(document.querySelector('[data-slot="color-picker-slider"][data-channel="alpha"]')).backgroundImage`
  )
  assert.notEqual(
    darkChecker,
    lightChecker,
    "checkerboard follows dark appearance"
  )
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-color-picker-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Color Picker: panel/area/thumb/swatch/input metrics, hue keys, preset navigation, format conversion, real area drag, narrow layout and reduced motion passed."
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
