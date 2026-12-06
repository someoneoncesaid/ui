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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-display-"))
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
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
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
        windowsVirtualKeyCode
      })
  }
  await open("resizable", '[data-slot="resizable-handle"]')
  await check('[data-slot="resizable-handle"]', {
    width: "1px",
    boxShadow: "none"
  })
  assert.deepEqual(
    await evaluate(
      `(() => {const handle=document.querySelector('[data-slot=resizable-handle]');const hit=getComputedStyle(handle,'::before');const grip=getComputedStyle(handle,'::after');return [hit.left,hit.right,grip.width,grip.height,grip.opacity]})()`
    ),
    ["-6px", "-6px", "4px", "32px", "0"]
  )
  await evaluate(
    'document.querySelector("[data-slot=resizable-handle]").focus()'
  )
  await pause(650)
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=resizable-handle]"),"::after").opacity'
    ),
    "1"
  )
  await key("ArrowRight", "ArrowRight", 39)
  assert.equal(
    await evaluate(
      'Number(document.querySelector("[data-slot=resizable-handle]").getAttribute("aria-valuenow"))'
    ),
    36
  )
  await key("Home", "Home", 36)
  assert.equal(
    await evaluate(
      'Number(document.querySelector("[data-slot=resizable-handle]").getAttribute("aria-valuenow"))'
    ),
    20
  )
  await key("End", "End", 35)
  assert.equal(
    await evaluate(
      'Number(document.querySelector("[data-slot=resizable-handle]").getAttribute("aria-valuenow"))'
    ),
    60
  )
  await key("Home", "Home", 36)
  const grip = await evaluate(
    `(() => {const box=document.querySelector('[data-slot=resizable-handle]').getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...grip })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...grip,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: grip.x + 50,
    y: grip.y,
    buttons: 1
  })
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=resizable-panel]")).pointerEvents'
    ),
    "none"
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: grip.x + 50,
    y: grip.y,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  assert.equal(
    await evaluate(
      'Number(document.querySelector("[data-slot=resizable-handle]").getAttribute("aria-valuenow"))>20'
    ),
    true
  )
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=resizable-panel]")).pointerEvents'
    ),
    "auto"
  )
  await evaluate(
    'document.querySelectorAll("[data-slot=resizable-handle]")[1].focus()'
  )
  await key("ArrowDown", "ArrowDown", 40)
  assert.equal(
    await evaluate(
      'Number(document.querySelectorAll("[data-slot=resizable-handle]")[1].getAttribute("aria-valuenow"))'
    ),
    61
  )
  const collapsible = '[aria-label="Collapsible panels"]'
  const collapseHandle = `${collapsible} > [data-slot="resizable-handle"]`
  await evaluate(
    `document.querySelector(${JSON.stringify(collapseHandle)}).focus()`
  )
  await key("Enter", "Enter", 13)
  await waitFor(
    () =>
      evaluate(
        `document.querySelector(${JSON.stringify(collapsible)}).firstElementChild.hasAttribute('data-collapsed')`
      ),
    "sidebar collapse"
  )
  await pause(650)
  await check(collapseHandle, {
    cursor: "pointer",
    backgroundColor: "rgba(0, 0, 0, 0)"
  })
  await check(`${collapseHandle} [data-side="before"]`, {
    width: "18px",
    height: "40px",
    opacity: "1",
    filter: "blur(0px)"
  })
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(collapsible)}).firstElementChild.hasAttribute('inert')`
    ),
    true
  )
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(collapsible)}).firstElementChild.getBoundingClientRect().width`
    ),
    0
  )
  async function clickRestore(side) {
    const point = await evaluate(
      `(() => { const box = document.querySelector(${JSON.stringify(collapseHandle)} + ' [data-side="${side}"]').getBoundingClientRect();return {x: box.left+box.width/2,y: box.top+box.height/2};})()`
    )
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point })
    await send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      ...point,
      button: "left",
      buttons: 1,
      clickCount: 1
    })
    await send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      ...point,
      button: "left",
      buttons: 0,
      clickCount: 1
    })
  }
  const collapsedShot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-resizable-collapsed.png",
    Buffer.from(collapsedShot.data, "base64")
  )
  const tabPoint = await evaluate(
    `(() => {const box=document.querySelector(${JSON.stringify(collapseHandle)} + ' [data-side="before"]').getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...tabPoint,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: tabPoint.x - 20,
    y: tabPoint.y,
    buttons: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    ...tabPoint,
    buttons: 1
  })
  const beforeRelease = await evaluate(
    `document.querySelector(${JSON.stringify(collapseHandle)}).getAttribute("aria-valuenow")`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...tabPoint,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(collapsible)}).firstElementChild.hasAttribute('data-collapsed')`
    ),
    true,
    `a drag returning to its start must not activate the restore tab (before release: ${beforeRelease})`
  )
  await clickRestore("before")
  await waitFor(
    () =>
      evaluate(
        `!document.querySelector(${JSON.stringify(collapsible)}).firstElementChild.hasAttribute('data-collapsed')`
      ),
    "click restores sidebar"
  )
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(collapseHandle)}).getAttribute('aria-valuenow')`
    ),
    "30"
  )
  await key("End", "End", 35)
  await waitFor(
    () =>
      evaluate(
        `document.querySelector(${JSON.stringify(collapsible)}).lastElementChild.hasAttribute('data-collapsed')`
      ),
    "workspace collapse"
  )
  await pause(650)
  await check(`${collapseHandle} [data-side="after"]`, { opacity: "1" })
  await check(`${collapseHandle} [data-side="before"]`, { opacity: "0" })
  await clickRestore("after")
  await waitFor(
    () =>
      evaluate(
        `!document.querySelector(${JSON.stringify(collapsible)}).lastElementChild.hasAttribute('data-collapsed')`
      ),
    "click restores workspace"
  )
  await key("Home", "Home", 36)
  await key("Enter", "Enter", 13)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(collapseHandle)}).getAttribute('aria-valuenow')`
    ),
    "30"
  )
  const verticalHandle = '[aria-label="Resize editor"]'
  await evaluate(
    `document.querySelector(${JSON.stringify(verticalHandle)}).focus()`
  )
  await key("Home", "Home", 36)
  await pause(650)
  await check(`${verticalHandle} [data-side="before"]`, {
    width: "40px",
    height: "18px",
    opacity: "1"
  })
  const verticalPoint = await evaluate(
    `(() => {const box=document.querySelector(${JSON.stringify(verticalHandle)} + ' [data-side="before"]').getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...verticalPoint,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...verticalPoint,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await waitFor(
    () =>
      evaluate(
        `document.querySelector(${JSON.stringify(verticalHandle)}).getAttribute('aria-valuenow') === '61'`
      ),
    "vertical tab restore"
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=resizable-handle]"),"::before").left'
    ),
    "-12px"
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=resizable-handle]"),"::after").transitionDuration'
    ),
    "0s"
  )
  await evaluate(
    `document.querySelector(${JSON.stringify(collapseHandle)}).focus()`
  )
  await key("Home", "Home", 36)
  await check(`${collapseHandle} [data-side="before"]`, {
    opacity: "1",
    scale: "1",
    filter: "blur(0px)",
    transitionDuration: "0s"
  })
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-resizable-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Resizable: divider/grip metrics, focus, arrows/min/max, pointer drag/content suppression, vertical keys, both collapse/restore tabs, inert content, single-click restoration, narrow hit area and reduced motion passed."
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
