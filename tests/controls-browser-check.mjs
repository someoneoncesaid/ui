import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-controls-"))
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
  async function open(name, selector) {
    await send("Page.navigate", {
      url: new URL(`components/${name}`, url).href,
    })
    await waitFor(
      () => evaluate(`!!document.querySelector(${JSON.stringify(selector)})`),
      name
    )
  }
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
  await open("button", "[data-sink-button]")
  for (const selector of [
    '[data-sink-button][data-variant="solid"]',
    "[data-sink-button][data-icon-only]",
  ]) {
    const rect = await evaluate(
      `(() => { const element = document.querySelector(${JSON.stringify(selector)}); const rect = element.getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: element.offsetWidth }; })()`
    )
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: rect.x,
      y: rect.y,
    })
    await send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x: rect.x,
      y: rect.y,
      button: "left",
      clickCount: 1,
    })
    const expected =
      rect.width > 220 ? ".985" : rect.width <= 48 ? ".96" : ".97"
    const measured = await evaluate(
      `document.querySelector(${JSON.stringify(selector)}).style.getPropertyValue("--measured-press-scale")`
    )
    assert.equal(Number(measured), Number(expected))
    await send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: rect.x,
      y: rect.y,
      button: "left",
      clickCount: 1,
    })
  }
  await open("checkbox", '[data-slot="checkbox"]')
  assert.deepEqual(
    await evaluate(`(() => {
    const element = document.querySelector('[data-slot="checkbox"]')
    const rect = element.getBoundingClientRect()
    return [rect.width, rect.height, getComputedStyle(element, '::before').width]
  })()`),
    [44, 44, "18px"]
  )
  await evaluate('document.querySelector("[data-slot=checkbox]").focus()')
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: " ",
      code: "Space",
      windowsVirtualKeyCode: 32,
    })
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=checkbox]").getAttribute("aria-checked")'
    ),
    "true"
  )
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=checkbox][aria-checked=mixed]").length'
    ),
    1
  )
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=checkbox]:disabled").length'
    ),
    1
  )
  await open("switch", '[data-slot="switch"]')
  assert.deepEqual(
    await evaluate(`(() => {
    const element = document.querySelector('[data-slot="switch"]')
    const rect = element.getBoundingClientRect()
    return [rect.width, rect.height, getComputedStyle(element, '::before').height]
  })()`),
    [42, 44, "24px"]
  )
  await click('[data-slot="switch"]')
  await pause(650)
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch-thumb]")).translate'
    ),
    "18px"
  )
  await evaluate(
    'document.querySelector("[data-slot=switch]").parentElement.dir = "rtl"'
  )
  await pause(650)
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch-thumb]")).translate'
    ),
    "-18px"
  )
  await evaluate(
    'document.querySelector("[data-sink-theme]").dataset.appearance = "dark"'
  )
  await pause(300)
  assert.notEqual(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch-thumb]")).backgroundColor'
    ),
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch]"), "::after").backgroundColor'
    )
  )
  await open("tabs", '[data-slot="tabs-indicator"]')
  await click('[data-slot="tabs-tab"]:nth-of-type(2)')
  await pause(650)
  assert.equal(
    await evaluate(`(() => {
    const marker = document.querySelector('[data-slot="tabs-indicator"]').getBoundingClientRect()
    const tab = document.querySelector('[data-slot="tabs-tab"][data-selected]').getBoundingClientRect()
    return Math.abs(marker.x - tab.x) < 1 && Math.abs(marker.width - tab.width) < 1
  })()`),
    true
  )
  await open("input", '[data-slot="input-group"]')
  await evaluate('document.querySelector("[data-slot=input]").focus()')
  assert.deepEqual(
    await evaluate(`(() => {
    const element = document.querySelector('[data-slot="input-group"]')
    return [element.getBoundingClientRect().height, getComputedStyle(element).borderRadius, getComputedStyle(element).boxShadow]
  })()`),
    [44, "18px", "none"]
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  })
  await open("switch", '[data-slot="switch"]')
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=switch-thumb]")).transitionDuration'
    ),
    "0s"
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Controls: width-aware button press, Arc geometry, checkbox Space/mixed/disabled, switch travel/RTL/dark, Tabs indicator, input focus and reduced motion passed."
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
