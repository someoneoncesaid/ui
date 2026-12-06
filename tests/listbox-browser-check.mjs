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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-listbox-"))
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
  await open("listbox", '[data-slot="listbox"]')
  await pause(350)
  const root = '[data-slot="listbox"]'
  const items = '[data-slot="listbox-item"]'
  await check(root, {
    borderRadius: "20px",
    paddingTop: "6px",
    borderTopWidth: "1px",
    gap: "0px",
    fontSize: "14px"
  })
  await check(items, {
    minHeight: "36px",
    fontSize: "14px",
    fontWeight: "400",
    paddingLeft: "11px",
    paddingRight: "34px",
    borderRadius: "14px"
  })
  await check('[data-slot="listbox-item"][data-selected]', {
    backgroundColor: "rgba(0, 0, 0, 0)"
  })
  await check('[data-slot="listbox-item"][data-disabled]', {
    opacity: "0.45",
    cursor: "not-allowed"
  })
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(root)}).getAttribute('aria-multiselectable')`
    ),
    "true"
  )
  await evaluate(`document.querySelector(${JSON.stringify(root)}).focus()`)
  await key("Home", "Home", 36)
  await key("ArrowDown", "ArrowDown", 40)
  assert.equal(
    await evaluate(
      `document.querySelectorAll(${JSON.stringify(items)})[1].getAttribute('aria-selected')`
    ),
    "true"
  )
  await key("End", "End", 35)
  assert.equal(
    await evaluate(
      `document.querySelectorAll(${JSON.stringify(items)})[3].getAttribute('aria-selected')`
    ),
    "true"
  )
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Home",
    code: "Home",
    windowsVirtualKeyCode: 36,
    modifiers: 8
  })
  await send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Home",
    code: "Home",
    windowsVirtualKeyCode: 36,
    modifiers: 8
  })
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="listbox-item"][data-selected]').length`
    ),
    4
  )
  const point = await evaluate(
    `(() => {const rect=document.querySelectorAll(${JSON.stringify(items)})[2].getBoundingClientRect();return {x:rect.left+20,y:rect.top+rect.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...point,
    button: "left",
    buttons: 1,
    clickCount: 1,
    modifiers: 4
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...point,
    button: "left",
    buttons: 0,
    clickCount: 1,
    modifiers: 4
  })
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="listbox-item"][data-selected]').length`
    ),
    3
  )
  const disabledPoint = await evaluate(
    `(() => {const rect=document.querySelector('[data-slot="listbox-item"][data-disabled]').getBoundingClientRect();return {x:rect.left+20,y:rect.top+rect.height/2};})()`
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
    await evaluate(
      `document.querySelector('[data-slot="listbox-item"][data-disabled]').getAttribute('aria-selected')`
    ),
    "false"
  )
  await evaluate(
    `document.querySelector(${JSON.stringify(root)}).focus();Object.assign(document.querySelector(${JSON.stringify(root)}).style,{maxHeight:'112px',overflowY:'auto'})`
  )
  await key("End", "End", 35)
  await pause(300)
  const scrolling = await evaluate(
    `(() => {const root=document.querySelector(${JSON.stringify(root)});const item=document.querySelectorAll(${JSON.stringify(items)})[3];return {scroll:root.scrollTop,rootBottom:root.getBoundingClientRect().bottom,itemBottom:item.getBoundingClientRect().bottom,pageY:scrollY};})()`
  )
  assert(
    scrolling.scroll > 0 && scrolling.itemBottom <= scrolling.rootBottom + 1
  )
  assert.equal(scrolling.pageY, 0)
  await evaluate(
    `document.querySelector(${JSON.stringify(root)}).style.maxHeight=''`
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
  await check('[data-slot="listbox-item-indicator"][data-selected]', {
    animationName: "none"
  })
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth <= innerWidth`),
    true
  )
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-listbox-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  await open("time-picker", '[data-slot="time-picker-control"]')
  await evaluate(
    `document.querySelector('[data-slot="time-picker-control"] [data-slot="popover-trigger"]').click()`
  )
  await waitFor(
    () =>
      evaluate(
        `document.querySelectorAll('[data-time-picker] [data-slot="listbox"]').length === 2`
      ),
    "Time Picker retains two columns"
  )
  await check('[data-time-picker] [data-slot="listbox"]', {
    fontSize: "16px",
    borderTopWidth: "0px"
  })
  assert.deepEqual(browserErrors, [])
  console.log(
    "Listbox: option metrics, selection/check state, keyboard/range/additive selection, disabled, scrolling, narrow/reduced motion and unchanged two-column Time Picker passed."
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
