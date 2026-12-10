import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const url = process.env.THEME_TEST_URL
if (!url) throw new Error("Set THEME_TEST_URL to the running docs site")
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-slider-"))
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
      url: new URL(`components/${name}`, url).href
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
  await open("slider", '[data-slot="slider-thumb-input"]')
  const thumb = '[data-slot="slider-thumb"]'
  const bubble = '[data-slot="slider-bubble"]'
  const input = '[data-slot="slider-thumb-input"]'
  await check('[data-slot="slider-control"]', {
    height: "44px",
    paddingLeft: "11px"
  })
  await check('[data-slot="slider-track"]', { height: "6px" })
  await check(thumb, { width: "22px", height: "22px" })
  await check(bubble, {
    minHeight: "28px",
    fontSize: "14px",
    fontWeight: "500",
    paddingLeft: "12px",
    opacity: "0",
    visibility: "hidden"
  })
  await evaluate(`document.querySelector('${input}').focus()`)
  await key("ArrowRight", "ArrowRight", 39)
  await pause(45)
  const intermediate = await evaluate(
    `Array.from(document.querySelector('[data-slot="slider"]').querySelectorAll('[data-slot="row"] [data-slot="rolling-column"] [data-digit]')).map(node=>({opacity:Number(node.style.opacity),translate:node.style.translate})).filter(item=>item.opacity>0 && item.opacity<1)`
  )
  assert(
    intermediate.length > 0,
    "digits have a visible intermediate rolling state"
  )
  await pause(300)
  await check(bubble, { opacity: "1", visibility: "visible" })
  assert.equal(await evaluate(`document.querySelector('${input}').value`), "76")
  assert.equal(
    await evaluate(
      `document.querySelector('${bubble} [data-slot="rolling-text"]').textContent`
    ),
    "76"
  )
  async function adjust(value) {
    await key("Home", "Home", 36)
    for (let step = 0; step < Math.floor(value / 10); step++)
      await key("PageUp", "PageUp", 33)
    for (let step = 0; step < value % 10; step++)
      await key("ArrowRight", "ArrowRight", 39)
  }
  await adjust(89)
  await pause(700)
  await key("ArrowRight", "ArrowRight", 39)
  await pause(45)
  assert.equal(await evaluate(`document.querySelector('${input}').value`), "90")
  await pause(800)
  async function visibleDigits() {
    return evaluate(
      `Array.from(document.querySelector('[data-slot="slider"]').querySelectorAll('[data-slot="row"] [data-slot="rolling-column"]')).map(column=>Array.from(column.querySelectorAll('[data-digit]')).filter(glyph=>glyph.style.visibility==='visible' && Number(glyph.style.opacity)>.99).map(glyph=>glyph.dataset.digit).join('')).join('')`
    )
  }
  assert.equal(await visibleDigits(), "90")
  await adjust(99)
  await pause(40)
  await key("ArrowRight", "ArrowRight", 39)
  await pause(40)
  await key("ArrowLeft", "ArrowLeft", 37)
  await pause(900)
  assert.equal(await visibleDigits(), "99")
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="row"] [data-slot="rolling-text"]').textContent`
    ),
    "99"
  )
  for (const [name, code] of [
    ["Home", 36],
    ["End", 35]
  ]) {
    await key(name, name, code)
    await pause(280)
    const bounds = await evaluate(
      `(()=>{const bubble=document.querySelector('${bubble}').getBoundingClientRect();const root=document.querySelector('[data-slot="slider"]').getBoundingClientRect();return {left:bubble.left-root.left,right:root.right-bubble.right}})()`
    )
    assert(bounds.left >= -0.5 && bounds.right >= -0.5, JSON.stringify(bounds))
  }
  await evaluate(`document.querySelector('[data-slot="slider"]').dir='rtl'`)
  for (const [name, code] of [
    ["Home", 36],
    ["End", 35]
  ]) {
    await key(name, name, code)
    await pause(280)
    const bounds = await evaluate(
      `(()=>{const b=document.querySelector('${bubble}').getBoundingClientRect();const r=document.querySelector('[data-slot="slider"]').getBoundingClientRect();return {left:b.left-r.left,right:r.right-b.right}})()`
    )
    assert(bounds.left >= -0.5 && bounds.right >= -0.5, JSON.stringify(bounds))
  }
  await evaluate(
    `document.querySelector('[data-slot="slider"]').removeAttribute('dir')`
  )
  await key("Tab", "Tab", 9)
  await pause(160)
  await check(bubble, { opacity: "0", visibility: "hidden" })
  const center = await evaluate(
    `(()=>{const r=document.querySelector('${thumb}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...center })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...center,
    button: "left",
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: center.x - 90,
    y: center.y,
    button: "left",
    buttons: 1
  })
  await pause(320)
  await check(bubble, { opacity: "1" })
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('${thumb}'),'::before').scale`
    ),
    "1.16"
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: center.x - 90,
    y: center.y,
    button: "left",
    clickCount: 1
  })
  await pause(300)
  assert.equal(
    await evaluate(
      `document.querySelector('${bubble}').hasAttribute('data-linger')`
    ),
    true
  )
  await pause(600)
  await check(bubble, { opacity: "0", visibility: "hidden" })
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await key("Tab", "Tab", 9)
  await evaluate(`document.querySelector('${input}').focus()`)
  await key("Home", "Home", 36)
  await check(bubble, { opacity: "1", transitionDuration: "0s" })
  assert.equal(await visibleDigits(), "0")
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }]
  })
  await key("End", "End", 35)
  await pause(35)
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await pause(35)
  assert.equal(
    await visibleDigits(),
    "100",
    "changing motion preference settles active wheels"
  )
  await adjust(50)
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth<=innerWidth`),
    true
  )
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-slider-bubble.png",
    Buffer.from(shot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Slider: rolling intermediate state, 89→90 carry, 99→100→99 retarget, default bubble metrics, keyboard values, edge clamping, real pointer drag, independent thumb lift, 700ms release linger, blur, narrow and reduced motion passed."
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
