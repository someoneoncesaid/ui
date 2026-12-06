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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-trigger-menu-"))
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
  await open("trigger-menu", '[data-slot="trigger-menu-input"]')
  const input = '[data-slot="trigger-menu-input"]'
  const content = '[data-slot="trigger-menu-content"]'
  const highlight = '[data-slot="trigger-menu-highlight"]'
  await check(input, {
    paddingTop: "11px",
    paddingLeft: "14px",
    fontSize: "16px",
    lineHeight: "24px",
    borderTopWidth: "1px",
    boxShadow: "none"
  })
  await evaluate(`document.querySelector(${JSON.stringify(input)}).focus()`)
  await send("Input.insertText", { text: "@" })
  await waitFor(
    () => evaluate(`!!document.querySelector(${JSON.stringify(content)})`),
    "mention opens"
  )
  await pause(650)
  await check(content, {
    width: "272px",
    borderRadius: "18px",
    paddingTop: "6px",
    borderTopWidth: "1px"
  })
  await check('[data-slot="trigger-menu-item"]', {
    minHeight: "36px",
    fontSize: "14px",
    fontWeight: "500",
    paddingLeft: "8px",
    borderRadius: "12px"
  })
  await check('[data-slot="trigger-menu-item"][data-disabled]', {
    opacity: "0.45"
  })
  await key("ArrowDown", "ArrowDown", 40)
  await pause(350)
  const before = await evaluate(
    `parseFloat(getComputedStyle(document.querySelector(${JSON.stringify(highlight)})).translate.split(' ')[1])`
  )
  await key("ArrowDown", "ArrowDown", 40)
  await pause(70)
  const moving = await evaluate(
    `(() => {const mark=document.querySelector(${JSON.stringify(highlight)});return {visual:parseFloat(getComputedStyle(mark).translate.split(' ')[1]),target:parseFloat(mark.style.translate.split(' ')[1]),opacity:getComputedStyle(mark).opacity};})()`
  )
  assert(
    moving.visual > before && moving.visual < moving.target,
    "highlight moves through intermediate positions"
  )
  await pause(300)
  await check('[data-slot="trigger-menu-item"][data-highlighted]', {
    backgroundColor: "rgba(0, 0, 0, 0)"
  })
  const aligned = await evaluate(
    `(() => {const mark=document.querySelector(${JSON.stringify(highlight)}).getBoundingClientRect();const row=document.querySelector('[data-slot="trigger-menu-item"][data-highlighted]').getBoundingClientRect();return Math.abs(mark.top-row.top)+Math.abs(mark.height-row.height);})()`
  )
  assert(aligned < 1)
  await key("ArrowUp", "ArrowUp", 38)
  await key("ArrowDown", "ArrowDown", 40)
  await pause(300)
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector(${JSON.stringify(highlight)})).opacity`
    ),
    "1"
  )
  await key("Escape", "Escape", 27)
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "Escape dismisses mention"
  )
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelector(${JSON.stringify(input)})`
    ),
    true
  )
  await evaluate(`document.querySelector(${JSON.stringify(input)}).select()`)
  await key("Backspace", "Backspace", 8)
  await send("Input.insertText", { text: "@hol" })
  await waitFor(
    () =>
      evaluate(
        `document.querySelectorAll('[data-slot="trigger-menu-item"]').length === 1`
      ),
    "query filters mention"
  )
  await key("ArrowDown", "ArrowDown", 40)
  await key("Enter", "Enter", 13)
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "mention inserts"
  )
  assert.match(
    await evaluate(`document.querySelector(${JSON.stringify(input)}).value`),
    /hollis/i
  )
  await evaluate(`document.querySelector(${JSON.stringify(input)}).select()`)
  await send("Input.insertText", { text: "@" })
  await pause(600)
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await key("ArrowDown", "ArrowDown", 40)
  await pause(50)
  await check(highlight, { transitionDuration: "0s" })
  const bounds = await evaluate(
    `(() => {const rect=document.querySelector(${JSON.stringify(content)}).getBoundingClientRect();return {left:rect.left,right:rect.right};})()`
  )
  assert(bounds.left >= 0 && bounds.right <= 390)
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-trigger-menu-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  const disabledPoint = await evaluate(
    `(() => {const rect=document.querySelector('[data-slot="trigger-menu-item"][data-disabled]').getBoundingClientRect();return {x:rect.left+20,y:rect.top+rect.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...disabledPoint,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...disabledPoint,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  assert.equal(
    await evaluate(`document.querySelector(${JSON.stringify(input)}).value`),
    "@"
  )
  const kofi = await evaluate(
    `(() => {const item=[...document.querySelectorAll('[data-slot="trigger-menu-item"]')].find(item=>item.textContent.includes('Kofi'));const rect=item.getBoundingClientRect();return {x:rect.left+20,y:rect.top+rect.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...kofi })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...kofi,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...kofi,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "pointer inserts mention"
  )
  assert.match(
    await evaluate(`document.querySelector(${JSON.stringify(input)}).value`),
    /kofi/i
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Trigger Menu: input/menu/item metrics, disabled item, moving highlight/intermediate alignment, reversal, Escape, filtering/insertion, narrow layout and reduced motion passed."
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
