import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const metrics = JSON.parse(
  fs.readFileSync(
    new URL("./fixtures/arc-popup-metrics.json", import.meta.url),
    "utf8"
  )
)

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-popups-"))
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
  async function click(selector) {
    await evaluate(
      `document.querySelector(${JSON.stringify(selector)}).click()`
    )
  }
  async function check(selector, expected) {
    await waitFor(
      () =>
        evaluate(
          `!!document.querySelector(${JSON.stringify(selector)})?.checkVisibility()`
        ),
      selector
    )
    const actual = await evaluate(`(() => {
      const css = getComputedStyle(document.querySelector(${JSON.stringify(selector)}))
      return Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map(key => [key, css[key]]))
    })()`)
    assert.deepEqual(actual, expected, selector)
  }
  async function key(key, code, value) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key,
        code,
        windowsVirtualKeyCode: value,
      })
  }
  async function capture(name) {
    const screenshot = await send("Page.captureScreenshot", { format: "png" })
    fs.writeFileSync(
      path.join("shots", name),
      Buffer.from(screenshot.data, "base64")
    )
  }
  await open("select", '[data-slot="select-trigger"]')
  await check('[data-slot="select-trigger"]', metrics.selectTrigger)
  const fieldAlignment = await evaluate(`(() => {
    const label = document.querySelector('[data-slot="field-label"]').getBoundingClientRect()
    const trigger = document.querySelector('[data-slot="select-trigger"]').getBoundingClientRect()
    return Math.abs(label.left - trigger.left) < 1
  })()`)
  assert.equal(fieldAlignment, true, "Select label must align with its field")
  await click('[data-slot="select-trigger"]')
  await check('[data-slot="select-item"]', metrics.selectItem)
  await key("ArrowDown", "ArrowDown", 40)
  await key("Enter", "Enter", 13)
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=select-value]").textContent.trim()'
      ),
    "selected value"
  )
  await click('[data-slot="select-trigger"]')
  await pause(650)
  await check('[data-slot="select-item"][data-selected]', metrics.selectItem)
  await capture("arc-select-typography.png")
  await evaluate('document.querySelector("[data-example]").dir = "rtl"')
  const rtlPadding = await evaluate(`(() => {
    const css = getComputedStyle(document.querySelector('[data-slot="select-item"]'))
    return [css.paddingLeft, css.paddingRight]
  })()`)
  assert.deepEqual(rtlPadding, ["34px", "11px"])

  await key("Escape", "Escape", 27)
  await open("menu", '[data-slot="menu-trigger"]')
  await check('[data-slot="menu-trigger"]', metrics.menuTrigger)
  await click('[data-slot="menu-trigger"]')
  await check('[data-slot="menu-content"]', metrics.menuContent)
  await check('[data-slot="menu-item"]', metrics.menuItem)
  await pause(650)
  await capture("arc-menu-typography.png")
  await key("Escape", "Escape", 27)
  await waitFor(
    () =>
      evaluate(
        'document.activeElement === document.querySelector("[data-slot=menu-trigger]")'
      ),
    "menu focus restores"
  )
  await open("combobox", '[data-slot="combobox-input"]')
  await check('[data-slot="combobox-input"]', metrics.comboboxInput)
  await click('[data-slot="combobox-trigger"]')
  await check('[data-slot="combobox-item"]', metrics.comboboxItem)
  await key("ArrowDown", "ArrowDown", 40)
  await key("Enter", "Enter", 13)
  await waitFor(
    () =>
      evaluate('!!document.querySelector("[data-slot=combobox-input]").value'),
    "combobox selection"
  )
  await open("popover", '[data-slot="popover-trigger"]')
  await click('[data-slot="popover-trigger"]')
  await check('[data-slot="popover-content"]', metrics.popover)
  await key("Escape", "Escape", 27)
  await waitFor(
    () =>
      evaluate(
        'document.activeElement === document.querySelector("[data-slot=popover-trigger]")'
      ),
    "popover focus restores"
  )
  await open("tooltip", '[data-slot="tooltip-trigger"]')
  const rect = await evaluate(
    `(() => { const r = document.querySelector('[data-slot="tooltip-trigger"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...rect })
  await check('[data-slot="tooltip-content"]', metrics.tooltip)
  await pause(200)
  const colors = await evaluate(
    `(() => { const css = getComputedStyle(document.querySelector('[data-slot="tooltip-content"]')); return [css.color, css.backgroundColor]; })()`
  )
  assert.notEqual(colors[0], colors[1])
  await capture("arc-tooltip-typography.png")
  await key("Escape", "Escape", 27)
  await send("Page.navigate", {
    url: new URL("preview?demo=tooltip-copy", url).href
  })
  const copyTrigger = '[data-slot="tooltip-trigger"][aria-label="Copy"]'
  await waitFor(() => evaluate(`!!document.querySelector('${copyTrigger}')`), "Copy tooltip demo")
  const copyPoint = await evaluate(`(() => {
    const box = document.querySelector('${copyTrigger}').getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  })()`)
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...copyPoint })
  const textFrame = '[data-slot="tooltip-text-frame"]'
  await waitFor(() => evaluate(`!!document.querySelector('${textFrame}')`), "Composed tooltip uses the text frame")
  const textWidth = () => evaluate(`document.querySelector('${textFrame}').offsetWidth`)
  const before = await textWidth()
  await evaluate('Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} } })')
  await click(copyTrigger)
  await waitFor(async () => (await textWidth()) > before, "Copy feedback widens the tooltip")
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('${textFrame} > [data-slot="visually-hidden"]')].map(node => node.textContent)`), ["Copied"])
  await send("Emulation.setDeviceMetricsOverride", {
    width: 260, height: 768, deviceScaleFactor: 1, mobile: false
  })
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await send("Page.navigate", {
    url: new URL("preview?demo=tooltip-disabled-button", url).href
  })
  await waitFor(() => evaluate('!!document.querySelector("[data-slot=tooltip-trigger]")'), "Narrow tooltip demo")
  const narrowTarget = await evaluate(`(() => {
    const box = document.querySelector('[data-slot="tooltip-trigger"]').getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  })()`)
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...narrowTarget })
  await waitFor(() => evaluate(`(() => {
    const tooltip = document.querySelector('[data-slot="tooltip-content"]');
    if (!tooltip) return false;
    const box = tooltip.getBoundingClientRect();
    const frame = tooltip.querySelector('[data-slot="tooltip-text-frame"]');
    return frame && getComputedStyle(tooltip).scale === "none" &&
      box.width > 0 && box.left >= 0 && box.right <= innerWidth &&
      frame.scrollWidth <= frame.clientWidth + 1;
  })()`), "Narrow tooltip fits without a scale-in transition")
  await send("Emulation.setEmulatedMedia", { features: [] })
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false
  })
  await send("Page.navigate", { url: new URL("preview?demo=hover-card", url).href })
  const hoverTrigger = '[data-slot="hover-card-trigger"]'
  const hoverCard = '[data-slot="hover-card-content"]'
  await waitFor(() => evaluate(`!!document.querySelector('${hoverTrigger}')`), "Hover Card trigger")
  const moveToCenter = async selector => {
    const point = await evaluate(`(() => {
      const box = document.querySelector('${selector}').getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    })()`)
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point })
  }
  await moveToCenter(hoverTrigger)
  await pause(200)
  assert.equal(await evaluate(`!!document.querySelector('${hoverCard}[data-open]')`), false)
  await waitFor(() => evaluate(`!!document.querySelector('${hoverCard}[data-open]')`), "Hover Card opens after the delay")
  await pause(650)
  assert.equal(await evaluate(`(() => {
    const trigger = document.querySelector('${hoverTrigger}').getBoundingClientRect();
    const card = document.querySelector('${hoverCard}').getBoundingClientRect();
    return Math.abs(card.top - trigger.bottom - 8) < 1;
  })()`), true, "Bottom Hover Card has an 8px anchor gap")
  await moveToCenter(hoverCard)
  await pause(220)
  assert.equal(await evaluate(`!!document.querySelector('${hoverCard}[data-open]')`), true)
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 })
  await waitFor(() => evaluate(`!document.querySelector('${hoverCard}[data-open]')`), "Hover Card closes after leaving")
  await open("select", '[data-slot="select-trigger"]')
  await evaluate('document.documentElement.style.fontSize = "18px"')
  const scaled = await evaluate(`(() => {
    const css = getComputedStyle(document.querySelector('[data-slot="select-trigger"]'))
    return [css.fontSize, css.lineHeight, css.paddingLeft, css.columnGap, css.height]
  })()`)
  assert.deepEqual(scaled, ["15.75px", "22.05px", "13.5px", "13.5px", "49.5px"])
  assert.deepEqual(browserErrors, [])
  console.log(
    "Popups: reference font sizes/weights/line heights, padding/gaps/radii, selected typography, Select/Combobox keys and Menu/Popover focus passed."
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
