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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-alert-dialog-"))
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
  await open("alert-dialog", '[data-slot="alert-dialog-trigger"]')
  const trigger = '[data-slot="alert-dialog-trigger"]'
  const content = '[data-slot="alert-dialog-content"]'
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await waitFor(
    () => evaluate(`!!document.querySelector(${JSON.stringify(content)})`),
    "alert opens"
  )
  await pause(500)
  await check(content, {
    width: "440px",
    paddingTop: "24px",
    gap: "24px",
    borderTopWidth: "1px",
    borderRadius: "34px",
    overflowY: "auto",
    transitionDuration: "0.16s, 0.58s, 0.58s"
  })
  await check('[data-slot="alert-dialog-title"]', {
    fontSize: "18px",
    fontWeight: "500",
    lineHeight: "25.2px"
  })
  await check('[data-slot="alert-dialog-description"]', {
    fontSize: "14px",
    lineHeight: "19.6px"
  })
  await check('[data-slot="alert-dialog-backdrop"]', {
    backdropFilter: "blur(7px)",
    transitionDuration: "0.24s"
  })
  const aria = await evaluate(
    `(() => {const root=document.querySelector(${JSON.stringify(content)});return {role:root.getAttribute('role'),modal:root.getAttribute('aria-modal'),label:document.getElementById(root.getAttribute('aria-labelledby'))?.textContent,description:document.getElementById(root.getAttribute('aria-describedby'))?.textContent};})()`
  )
  assert.equal(aria.role, "alertdialog")
  assert.equal(aria.modal, "true")
  assert.ok(aria.label?.includes("Delete this project?"))
  assert.ok(aria.description?.includes("permanently deletes"))
  const { nodes } = await send("Accessibility.getFullAXTree")
  const warning = nodes.filter(node => !node.ignored && node.role?.value === "alertdialog")
  assert.deepEqual(warning.map(node => node.name?.value), ["Delete this project?"])
  assert.equal(warning[0].description?.value.split("permanently deletes").length, 2)
  assert.equal(
    await evaluate(`document.activeElement.textContent.trim()`),
    "Cancel"
  )
  await key("Tab", "Tab", 9)
  assert.equal(
    await evaluate(`document.activeElement.textContent.trim()`),
    "Delete"
  )
  await key("Tab", "Tab", 9)
  assert.equal(
    await evaluate(`document.activeElement.textContent.trim()`),
    "Cancel"
  )
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x: 5,
    y: 5,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: 5,
    y: 5,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  assert.equal(
    await evaluate(`!!document.querySelector(${JSON.stringify(content)})`),
    true
  )
  await evaluate(
    `window.previousAlert = document.querySelector(${JSON.stringify(content)});document.querySelector('[data-slot="alert-dialog-close"]').click()`
  )
  await pause(40)
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await pause(500)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(content)}) === window.previousAlert`
    ),
    true
  )
  assert.equal(
    await evaluate(
      `document.querySelectorAll(${JSON.stringify(content)}).length`
    ),
    1
  )
  await key("Escape", "Escape", 27)
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "Escape closes alert"
  )
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelector(${JSON.stringify(trigger)})`
    ),
    true
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await pause(200)
  const bounds = await evaluate(
    `(() => {const box=document.querySelector(${JSON.stringify(content)}).getBoundingClientRect();return {left:box.left,right:box.right,width:box.width,top:box.top,bottom:box.bottom};})()`
  )
  assert.equal(bounds.width, 358)
  assert(
    bounds.left >= 16 &&
      bounds.right <= 374 &&
      bounds.top >= 16 &&
      bounds.bottom <= 828
  )
  await check(content, {
    transitionProperty: "opacity",
    translate: "none",
    scale: "none"
  })
  await check('[data-slot="alert-dialog-backdrop"]', {
    transitionDuration: "0.12s"
  })
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-alert-dialog-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  const lightSurface = await evaluate(
    `getComputedStyle(document.querySelector(${JSON.stringify(content)})).backgroundColor`
  )
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-reduced-transparency", value: "reduce" },
      { name: "prefers-color-scheme", value: "dark" }
    ]
  })
  await pause(150)
  await check('[data-slot="alert-dialog-backdrop"]', { backdropFilter: "none" })
  assert.notEqual(
    await evaluate(
      `getComputedStyle(document.querySelector(${JSON.stringify(content)})).backgroundColor`
    ),
    lightSurface
  )
  await evaluate(
    `document.querySelector('[data-slot="alert-dialog-description"]').textContent = 'A long project description with files and deployment history. '.repeat(80)`
  )
  const overflow = await evaluate(
    `(() => {const root=document.querySelector(${JSON.stringify(content)});const rect=root.getBoundingClientRect();return {scrollHeight:root.scrollHeight,height:root.clientHeight,top:rect.top,bottom:rect.bottom};})()`
  )
  assert(
    overflow.scrollHeight > overflow.height &&
      overflow.top >= 16 &&
      overflow.bottom <= 828
  )
  await evaluate(
    `document.querySelector('[data-slot="alert-dialog-close"]').click()`
  )
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "Cancel closes alert"
  )
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelector(${JSON.stringify(trigger)})`
    ),
    true
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Alert Dialog: surface/type/spacing, ARIA, initial cancel focus, Tab trap, outside protection, rapid reopen, Escape/Cancel return, narrow layout and reduced motion passed."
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
