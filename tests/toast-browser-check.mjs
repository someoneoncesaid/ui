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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-toast-"))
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
  await open("toast", "button")
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === 'Create Event').click()`
  )
  await waitFor(
    () => evaluate(`!!document.querySelector('[data-slot="toast-title"]')`),
    "toast entry"
  )
  await pause(650)
  const toast = '[data-slot="toast"][data-front]'
  await check('[data-slot="toast-region"]', { width: "360px" })
  await check(toast, {
    paddingTop: "12px",
    paddingRight: "12px",
    paddingBottom: "12px",
    paddingLeft: "16px",
    borderTopWidth: "1px",
    borderRadius: "26px",
    gap: "12px",
    display: "flex"
  })
  await check(`${toast} [data-slot="toast-title"]`, {
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "20px"
  })
  await check(`${toast} [data-slot="toast-description"]`, {
    fontSize: "14px",
    lineHeight: "20px"
  })
  await check(`${toast} [data-slot="toast-icon"]`, {
    width: "18px",
    height: "20px"
  })
  await check(`${toast} [data-slot="toast-close"]`, {
    width: "28px",
    height: "28px"
  })
  await check(`${toast} [data-slot="toast-action"]`, {
    height: "28px",
    fontSize: "14px",
    fontWeight: "500"
  })
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(toast)}).getAttribute('data-type')`
    ),
    "success"
  )
  const regionPoint = await evaluate(
    `(() => {const rect=document.querySelector(${JSON.stringify(toast)}).getBoundingClientRect();return {x:rect.x+20,y:rect.y+20};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...regionPoint })
  await pause(300)
  await evaluate(`document.querySelector('[data-slot="toast-action"]').focus()`)
  await key("Enter", "Enter", 13)
  await waitFor(
    () => evaluate(`!document.querySelector('[data-slot="toast"]')`),
    "action dismisses toast"
  )
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === 'Start upload').click()`
  )
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="toast"]')?.getAttribute('data-type') === 'loading'`
      ),
    "loading toast"
  )
  await pause(650)
  await check(`${toast} [data-slot="toast-icon"] > svg`, {
    animationName: "example-spin"
  })
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === 'Finish upload').click()`
  )
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="toast-title"]')?.textContent === 'Upload complete'`
      ),
    "update existing toast"
  )
  assert.equal(
    await evaluate(`document.querySelectorAll('[data-slot="toast"]').length`),
    1
  )
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === 'Show error').click()`
  )
  await waitFor(
    () =>
      evaluate(`document.querySelectorAll('[data-slot="toast"]').length === 2`),
    "stack grows"
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 })
  await evaluate(`document.activeElement.blur()`)
  await pause(650)
  const tucked = await evaluate(
    `(() => {const item = document.querySelector('[data-slot="toast"]:not([data-front])');const css=getComputedStyle(item);return {scale:css.scale,translate:css.translate,expanded:item.hasAttribute('data-expanded')};})()`
  )
  assert.equal(tucked.expanded, false)
  assert.equal(tucked.scale, "0.95")
  assert.match(tucked.translate, /-14px/)
  const frontPoint = await evaluate(
    `(() => {const rect=document.querySelector(${JSON.stringify(toast)}).getBoundingClientRect();return {x:rect.x+20,y:rect.y+20};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...frontPoint })
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="toast-region"]').hasAttribute('data-expanded')`
      ),
    "hover expands stack"
  )
  await pause(500)
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('[data-slot="toast"]:not([data-front])')).scale`
    ),
    "1"
  )
  await evaluate(
    `document.querySelector(${JSON.stringify(toast)} + ' [data-slot="toast-close"]').focus()`
  )
  await key("Enter", "Enter", 13)
  await waitFor(
    () =>
      evaluate(`document.querySelectorAll('[data-slot="toast"]').length === 1`),
    "close button dismisses front"
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await pause(400)
  const bounds = await evaluate(
    `(() => {const rect=document.querySelector('[data-slot="toast-region"]').getBoundingClientRect();return {left:rect.left,right:rect.right,width:rect.width};})()`
  )
  assert.equal(bounds.width, 326)
  assert.equal(bounds.left, 32)
  assert.equal(bounds.right, 358)
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === 'Create Event').click()`
  )
  await pause(650)
  const actionBounds = await evaluate(
    `(() => {const toast=document.querySelector(${JSON.stringify(toast)});const action=toast.querySelector('[data-slot="toast-action"]').getBoundingClientRect();const description=toast.querySelector('[data-slot="toast-description"]').getBoundingClientRect();return {actionTop:action.top,descriptionBottom:description.bottom,actionRight:action.right,toastRight:toast.getBoundingClientRect().right};})()`
  )
  assert(actionBounds.actionTop >= actionBounds.descriptionBottom)
  assert(actionBounds.actionRight <= actionBounds.toastRight)
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === 'Start upload').click()`
  )
  await pause(300)
  await check(
    '[data-slot="toast"][data-type="loading"] [data-slot="toast-icon"] > svg',
    { animationName: "none" }
  )
  await check(`${toast} [data-slot="toast-close"]`, {
    transitionDuration: "0s"
  })
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-toast-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "no-preference" },
      { name: "prefers-color-scheme", value: "dark" }
    ]
  })
  await pause(400)
  const darkRoles = await evaluate(
    `(() => {const toast=document.querySelector(${JSON.stringify(toast)});const probe=document.createElement('span');toast.append(probe);probe.style.background='var(--tile-surface-raised)';probe.style.border='1px solid var(--tile-border)';const a=getComputedStyle(toast);const b=getComputedStyle(probe);const roles=[a.backgroundColor,b.backgroundColor,a.borderTopColor,b.borderTopColor];probe.remove();return roles;})()`
  )
  assert.equal(darkRoles[0], darkRoles[1])
  assert.equal(darkRoles[2], darkRoles[3])
  const beforeSwipe = await evaluate(
    `document.querySelectorAll('[data-slot="toast"]').length`
  )
  const swipePoint = await evaluate(
    `(() => {const rect=document.querySelector(${JSON.stringify(toast)}).getBoundingClientRect();return {x:rect.x+70,y:rect.y+15};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...swipePoint })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...swipePoint,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  for (let step = 1; step <= 8; step++)
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: swipePoint.x + step * 20,
      y: swipePoint.y,
      buttons: 1
    })
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(toast)}).hasAttribute('data-swiping')`
    ),
    true
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: swipePoint.x + 160,
    y: swipePoint.y,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await waitFor(
    () =>
      evaluate(
        `document.querySelectorAll('[data-slot="toast"]').length === ${beforeSwipe - 1}`
      ),
    "swipe dismisses toast"
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Toast: typography, surfaces, action/close keyboard, loading update, stack peek/hover, narrow layout, reduced motion, dark roles and swipe dismissal passed."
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
