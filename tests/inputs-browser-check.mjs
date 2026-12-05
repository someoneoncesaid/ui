import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const metrics = JSON.parse(
  fs.readFileSync(
    new URL("./fixtures/arc-input-metrics.json", import.meta.url),
    "utf8"
  )
)

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-inputs-"))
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
  await send("Target.activateTarget", { targetId }, null)
  await send("Page.enable")
  await send("Runtime.enable")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 1000,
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
  async function check(selector, expected) {
    const actual = await evaluate(
      `(() => { const css = getComputedStyle(document.querySelector(${JSON.stringify(selector)})); return Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map(key => [key, css[key]])); })()`
    )
    assert.deepEqual(actual, expected, selector)
  }
  async function key(key, code, value) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key,
        code,
        windowsVirtualKeyCode: value,
        ...(key === "Enter" && type === "keyDown" ? { text: "\r" } : {}),
      })
  }
  async function capture(name) {
    const screenshot = await send("Page.captureScreenshot", { format: "png" })
    fs.writeFileSync(
      path.join("shots", name),
      Buffer.from(screenshot.data, "base64")
    )
  }
  await open("accordion", '[data-slot="accordion-trigger"]')
  await pause(500)
  await check('[data-slot="accordion-trigger"]', metrics.accordionTrigger)
  await check('[data-slot="accordion-panel"]', metrics.accordionPanel)
  await check('[data-slot="accordion-copy"]', metrics.accordionCopy)
  const firstPanel = await evaluate(
    'document.querySelector("[data-slot=accordion-trigger]").getAttribute("aria-controls")'
  )
  await click('[data-slot="accordion-trigger"]')
  await pause(40)
  await click('[data-slot="accordion-trigger"]')
  await pause(600)
  assert.equal(
    await evaluate(
      `document.getElementById(${JSON.stringify(firstPanel)})?.checkVisibility()`
    ),
    true,
    "Accordion can reverse during close"
  )
  await capture("arc-accordion.png")
  await evaluate(
    'document.querySelectorAll("[data-slot=accordion-trigger]")[1].focus()'
  )
  assert.equal(await evaluate("document.activeElement === document.querySelectorAll('[data-slot=accordion-trigger]')[1]"), true)
  await key("Enter", "Enter", 13)
  await pause(600)
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=accordion-trigger]")[1].getAttribute("aria-expanded")'
    ),
    "true"
  )
  await open("collapsible", '[data-slot="collapsible-trigger"]')
  await click('[data-slot="collapsible-trigger"]')
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=collapsible-panel]")?.checkVisibility()'
      ),
    "Collapsible opens"
  )
  await pause(600)
  await click('[data-slot="collapsible-trigger"]')
  await waitFor(
    () =>
      evaluate(
        '!document.querySelector("[data-slot=collapsible-panel]")?.checkVisibility()'
      ),
    "Collapsible closes"
  )
  await open("radio", '[data-slot="radio"]')
  await check('[data-slot="radio-copy"] strong', metrics.radioLabel)
  await check('[data-slot="radio-copy"] small', metrics.radioDescription)
  await check(
    '[data-slot="radio-group"] > [data-slot="label"]',
    metrics.radioOption
  )
  await check('[data-slot="radio"]', metrics.radioMark)
  await check('[data-slot="radio-indicator"]', metrics.radioDot)
  await evaluate('document.querySelector("[data-slot=radio]").focus()')
  await key("ArrowDown", "ArrowDown", 40)
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=radio]")[1].getAttribute("aria-checked")'
    ),
    "true"
  )
  await pause(300)
  await capture("arc-radio.png")
  await open("slider", '[data-slot="slider-thumb"]')
  await check('[data-slot="field-label"]', metrics.sliderLabel)
  await check('[data-slot="slider-control"]', metrics.sliderControl)
  await check('[data-slot="slider-track"]', metrics.sliderTrack)
  await check('[data-slot="slider-thumb"]', metrics.sliderThumb)
  await evaluate('document.querySelector("[data-slot=slider-thumb-input]").focus()')
  await key("ArrowRight", "ArrowRight", 39)
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=slider-thumb-input]").value'
    ),
    "76"
  )
  await key("Home", "Home", 36)
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=slider-thumb-input]").value'
    ),
    "0"
  )
  await key("End", "End", 35)
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=slider-thumb-input]").value'
    ),
    "100"
  )
  await capture("arc-slider.png")
  await open("progress", '[data-slot="progress-track"]')
  await check('[data-slot="progress-label"]', metrics.progressLabel)
  await check('[data-slot="progress-track"]', metrics.progressTrack)
  await evaluate(
    'Array.from(document.querySelectorAll("[data-slot=controls] button")).find(button => button.textContent === "Increase").click()'
  )
  await evaluate(
    'Array.from(document.querySelectorAll("[data-slot=controls] button")).find(button => button.textContent === "Increase").click()'
  )
  await waitFor(
    () =>
      evaluate(
        'document.querySelector("[data-slot=progress]").hasAttribute("data-complete")'
      ),
    "Progress completes"
  )
  await pause(700)
  assert.equal(
    await evaluate('!!document.querySelector("[data-slot=progress-done]")'),
    true
  )
  await capture("arc-progress.png")
  await evaluate(
    'Array.from(document.querySelectorAll("[data-slot=controls] button")).find(button => button.textContent === "Indeterminate").click()'
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[role=progressbar]").hasAttribute("aria-valuenow")'
    ),
    false
  )
  await open("rating", '[data-slot="rating-radio"]')
  await check('[data-slot="rating-label"]', metrics.ratingLabel)
  await check('[data-slot="rating-item"]', metrics.ratingCell)
  await check('[data-slot="rating-item"] > svg', metrics.ratingGlyph)
  await check('[data-slot="rating-value"]', metrics.ratingValue)
  await click(
    '[data-slot="rating-item"]:nth-child(4) [data-slot="rating-radio"]'
  )
  await waitFor(
    () =>
      evaluate(
        'document.querySelector("[data-slot=rating-value]").textContent.includes("4 out of 5")'
      ),
    "Rating value updates"
  )
  await pause(500)
  await capture("arc-rating.png")
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  })
  await open("accordion", '[data-slot="accordion-trigger"]')
  await click('[data-slot="accordion-trigger"]')
  await pause(50)
  assert.equal(
    await evaluate(
      '!!document.querySelector("[data-slot=accordion-panel]")?.checkVisibility()'
    ),
    false
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Inputs: reference typography/spacing, Accordion reversal/Enter, Collapsible open/close, Radio arrows, Slider keys/limits, Progress states, Rating value and reduced motion passed."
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
