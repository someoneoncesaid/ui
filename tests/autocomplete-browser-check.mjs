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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-autocomplete-"))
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
  await open("autocomplete", '[data-slot="autocomplete-input"]')
  const input = '[data-slot="autocomplete-input"]'
  const content = '[data-slot="autocomplete-content"]'
  const frame = '[data-slot="autocomplete-frame"]'
  await check(input, {
    height: "44px",
    fontSize: "14px",
    borderRadius: "18px",
    borderTopWidth: "1px"
  })
  await check('[data-slot="autocomplete-label"]', {
    fontSize: "14px",
    fontWeight: "500"
  })
  await evaluate(`document.querySelector(${JSON.stringify(input)}).focus()`)
  await key("ArrowDown", "ArrowDown", 40)
  await waitFor(
    () => evaluate(`!!document.querySelector(${JSON.stringify(content)})`),
    "suggestions open"
  )
  await pause(500)
  await check(content, {
    borderRadius: "26px",
    borderTopWidth: "1px",
    paddingTop: "5px"
  })
  await check('[data-slot="autocomplete-item"]', {
    minHeight: "36px",
    fontSize: "14px",
    fontWeight: "400",
    paddingLeft: "12px",
    borderRadius: "21px"
  })
  await check('[data-slot="autocomplete-item"][data-disabled]', {
    opacity: "0.42",
    cursor: "not-allowed"
  })
  const originalHeight = await evaluate(
    `document.querySelector(${JSON.stringify(frame)}).getBoundingClientRect().height`
  )
  async function type(text) {
    await evaluate(
      `document.querySelector(${JSON.stringify(input)}).focus();document.querySelector(${JSON.stringify(input)}).select()`
    )
    await send("Input.insertText", { text })
  }
  await type("Ap")
  await waitFor(
    () =>
      evaluate(
        `document.querySelector(${JSON.stringify(frame)})?.getAnimations().some(animation=>animation.playState==='running')`
      ),
    "height morph starts"
  )
  const morph = await evaluate(
    `(() => {const frame=document.querySelector(${JSON.stringify(frame)});const animation=frame.getAnimations()[0];animation.pause();animation.currentTime=100;return {height:parseFloat(getComputedStyle(frame).height),target:frame.firstElementChild.getBoundingClientRect().height};})()`
  )
  assert(
    morph.height < originalHeight && morph.height > morph.target,
    "filter height is between old and new values"
  )
  await type("Bl")
  await pause(550)
  const settled = await evaluate(
    `(() => {const frame=document.querySelector(${JSON.stringify(frame)});return {height:frame.getBoundingClientRect().height,target:frame.firstElementChild.getBoundingClientRect().height,animations:frame.getAnimations().length,overflow:getComputedStyle(frame).overflow};})()`
  )
  assert(Math.abs(settled.height - settled.target) < 0.5)
  assert.equal(settled.animations, 0)
  assert.equal(settled.overflow, "visible")
  await key("ArrowDown", "ArrowDown", 40)
  const highlighted = await evaluate(
    `document.querySelector('[data-slot="autocomplete-item"][data-highlighted]')?.textContent.trim()`
  )
  assert(highlighted)
  await key("Enter", "Enter", 13)
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "selection closes suggestions"
  )
  assert.equal(
    await evaluate(`document.querySelector(${JSON.stringify(input)}).value`),
    highlighted
  )
  await type("zzzz")
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="autocomplete-empty"]')?.textContent.includes('No results')`
      ),
    "empty state"
  )
  await pause(500)
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="autocomplete-item"]').length`
    ),
    0
  )
  await key("Escape", "Escape", 27)
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(content)})`),
    "Escape closes suggestions"
  )
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelector(${JSON.stringify(input)})`
    ),
    true
  )
  await type("Ap")
  await pause(450)
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await type("P")
  await pause(100)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(frame)}).getAnimations().length`
    ),
    0
  )
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth <= innerWidth`),
    true
  )
  const bounds = await evaluate(
    `(() => {const box=document.querySelector(${JSON.stringify(content)}).getBoundingClientRect();return {left:box.left,right:box.right};})()`
  )
  assert(bounds.left >= 0 && bounds.right <= 390)
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-autocomplete-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 360,
    deviceScaleFactor: 1,
    mobile: false
  })
  await type("")
  await key("ArrowDown", "ArrowDown", 40)
  await pause(250)
  const navigation = await evaluate(
    `(() => {const items=[...document.querySelectorAll('[data-slot="autocomplete-item"]:not([data-disabled])')];return {count:items.length,current:items.findIndex(item=>item.hasAttribute('data-highlighted'))};})()`
  )
  for (let index = navigation.current + 1; index < navigation.count; index++)
    await key("ArrowDown", "ArrowDown", 40)
  await pause(250)
  const shortViewport = await evaluate(
    `(() => {const option=document.querySelector('[data-slot="autocomplete-item"][data-highlighted]');const list=document.querySelector('[data-slot="autocomplete-list"]');const box=option?.getBoundingClientRect();const bounds=list.getBoundingClientRect();return {text:option?.textContent.trim(),bottom:box?.bottom,listBottom:bounds.bottom,top:box?.top,listTop:bounds.top};})()`
  )
  assert.equal(shortViewport.text, "Strawberry")
  assert(
    shortViewport.bottom <= shortViewport.listBottom + 1 &&
      shortViewport.top >= shortViewport.listTop - 1
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Autocomplete: input/list metrics, disabled option, real filtering and height morph/reversal, keyboard selection/Escape, empty, narrow layout and reduced motion passed."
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
