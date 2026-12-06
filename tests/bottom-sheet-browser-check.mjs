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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-bottom-sheet-"))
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
  await open("bottom-sheet", '[data-slot="drawer-trigger"]')
  const content = '[data-slot="drawer-content"][data-side="bottom"]'
  const trigger = '[data-slot="drawer-trigger"]'
  const handle = '[data-slot="drawer-handle"]'
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await waitFor(
    () => evaluate(`!!document.querySelector(${JSON.stringify(content)})`),
    "sheet opens"
  )
  await pause(750)
  await check(content, {
    width: "576px",
    borderTopLeftRadius: "34px",
    borderTopRightRadius: "34px",
    borderBottomWidth: "0px",
    overflowY: "hidden"
  })
  await check('[data-slot="drawer-header"]', {
    paddingTop: "8px",
    paddingLeft: "20px",
    paddingBottom: "16px",
    borderBottomWidth: "0px",
    cursor: "grab"
  })
  await check(handle, {
    width: "36px",
    height: "5px",
    paddingTop: "7.5px",
    paddingLeft: "10px",
    boxShadow: "none"
  })
  await check('[data-slot="drawer-body"]', {
    paddingTop: "4px",
    paddingLeft: "20px",
    fontSize: "14px"
  })
  await check('[data-slot="drawer-footer"]', {
    flexDirection: "column",
    borderTopWidth: "0px",
    paddingBottom: "24px"
  })
  await check('[data-slot="drawer-title"]', {
    fontSize: "18px",
    fontWeight: "500"
  })
  await evaluate(`document.querySelector('[aria-label="Increase"]').click()`)
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="drawer-body"] strong').textContent`
    ),
    "360"
  )
  await evaluate(`document.querySelector('[aria-label="Decrease"]').click()`)
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="drawer-body"] strong').textContent`
    ),
    "350"
  )
  const start = await evaluate(
    `(() => {const sheet=document.querySelector(${JSON.stringify(content)}).getBoundingClientRect();const grip=document.querySelector(${JSON.stringify(handle)}).getBoundingClientRect();return {top:sheet.top,x:grip.left+grip.width/2,y:grip.top+grip.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: start.x,
    y: start.y
  })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x: start.x,
    y: start.y,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  for (let step = 1; step <= 4; step++)
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: start.x,
      y: start.y + step * 10,
      buttons: 1
    })
  await pause(120)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(content)}).hasAttribute('data-dragging')`
    ),
    true
  )
  await check('[data-slot="drawer-header"]', { cursor: "grabbing" })
  assert(
    await evaluate(
      `document.querySelector(${JSON.stringify(content)}).getBoundingClientRect().top > ${start.top + 20}`
    )
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: start.x,
    y: start.y + 40,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await pause(900)
  assert(
    await evaluate(
      `Math.abs(document.querySelector(${JSON.stringify(content)}).getBoundingClientRect().top - ${start.top}) < 1`
    )
  )
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x: start.x,
    y: start.y,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  for (let step = 1; step <= 8; step++)
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: start.x,
      y: start.y + step * 25,
      buttons: 1
    })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: start.x,
    y: start.y + 200,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "drag dismisses sheet"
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
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await pause(750)
  await check(content, { width: "390px" })
  await check('[data-slot="drawer-header"]', {
    paddingLeft: "16px",
    paddingRight: "16px"
  })
  await check('[data-slot="drawer-body"]', { paddingLeft: "16px" })
  const lightBackdrop = await evaluate(
    `getComputedStyle(document.querySelector('[data-slot="drawer-backdrop"]')).backgroundColor`
  )
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: "dark" }
    ]
  })
  await check(handle, { transitionDuration: "0s" })
  assert.notEqual(
    await evaluate(
      `getComputedStyle(document.querySelector('[data-slot="drawer-backdrop"]')).backgroundColor`
    ),
    lightBackdrop
  )
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-bottom-sheet-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  await evaluate(
    `(() => {const body=document.querySelector('[data-slot="drawer-body"]');const paragraph=document.createElement('p');paragraph.textContent='A long goal description. '.repeat(200);body.append(paragraph);})()`
  )
  await pause(200)
  const overflow = await evaluate(
    `(() => {const body=document.querySelector('[data-slot="drawer-body"]');body.scrollTop=80;return body.scrollHeight>body.clientHeight;})()`
  )
  assert.equal(overflow, true)
  await pause(150)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(content)}).hasAttribute('data-scrolled')`
    ),
    true
  )
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('[data-slot="drawer-header"]'),'::after').opacity`
    ),
    "1"
  )
  await evaluate(
    `document.querySelector('[data-slot="drawer-body"]').scrollTop=0`
  )
  await pause(100)
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('[data-slot="drawer-header"]'),'::after').opacity`
    ),
    "0"
  )
  await key("Escape", "Escape", 27)
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "Escape closes sheet"
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Bottom Sheet: real component geometry, handle/header/footer, goal controls, drag return/dismiss, focus return, narrow/dark/reduced motion and scroll hairline passed."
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
