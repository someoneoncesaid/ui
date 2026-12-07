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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-collapsible-"))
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
  await open("collapsible", '[data-slot="collapsible-trigger"]')
  const root = '[data-slot="collapsible"]'
  const trigger = '[data-slot="collapsible-trigger"]'
  const panel = '[data-slot="collapsible-panel"]'
  await check(root, {
    width: "352px",
    borderRadius: "34px",
    borderTopWidth: "1px"
  })
  await check(trigger, {
    minHeight: "64px",
    paddingTop: "16px",
    paddingLeft: "20px",
    fontSize: "14px"
  })
  await check(`${trigger} > svg`, { width: "18px", height: "18px" })
  const closedHeight = await evaluate(
    `document.querySelector(${JSON.stringify(root)}).getBoundingClientRect().height`
  )
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await waitFor(
    () => evaluate(`!!document.querySelector(${JSON.stringify(panel)})`),
    "details open"
  )
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('[data-slot="collapsible-copy"]')?.getAnimations().some(animation=>animation.transitionProperty==='opacity')`
      ),
    "copy fade starts"
  )
  const fade = await evaluate(
    `(() => {const copy=document.querySelector('[data-slot="collapsible-copy"]');const animation=copy.getAnimations().find(animation=>animation.transitionProperty==='opacity');animation.pause();animation.currentTime=60;const held=Number(getComputedStyle(copy).opacity);animation.currentTime=220;const middle=Number(getComputedStyle(copy).opacity);animation.finish();return {held,middle};})()`
  )
  assert.equal(fade.held, 0)
  assert(fade.middle > 0 && fade.middle < 1)
  await pause(550)
  await check(panel, { borderTopWidth: "0px" })
  await check('[data-slot="collapsible-copy"]', {
    paddingTop: "16px",
    paddingLeft: "20px",
    paddingBottom: "20px",
    opacity: "1"
  })
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(panel)}).querySelectorAll('[data-slot="collapsible-copy"]').length`
    ),
    1
  )
  await check(`${trigger} > svg`, { rotate: "180deg" })
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).focus()`)
  await key("Tab", "Tab", 9)
  assert.equal(
    await evaluate(`document.activeElement.textContent`),
    "View receipt"
  )
  const expandedHeight = await evaluate(
    `document.querySelector(${JSON.stringify(root)}).getBoundingClientRect().height`
  )
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  const closing = await evaluate(
    `(() => {const panel=document.querySelector(${JSON.stringify(panel)});const animation=panel.getAnimations().find(animation=>animation.transitionProperty==='height');animation.pause();animation.currentTime=100;return {height:panel.getBoundingClientRect().height,inert:panel.hasAttribute('inert'),focused:document.activeElement === document.querySelector(${JSON.stringify(trigger)})};})()`
  )
  assert(closing.height > 0 && closing.height < expandedHeight - closedHeight)
  assert.equal(closing.inert, true)
  assert.equal(closing.focused, true)
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await pause(550)
  assert(
    await evaluate(
      `Math.abs(document.querySelector(${JSON.stringify(root)}).getBoundingClientRect().height-${expandedHeight})<.5`
    )
  )
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  const edge = await evaluate(
    `(() => {const panel=document.querySelector(${JSON.stringify(panel)});const animation=panel.getAnimations().find(animation=>animation.transitionProperty==='height');animation.pause();animation.currentTime=399;const height=panel.getBoundingClientRect().height;animation.finish();return height;})()`
  )
  assert(edge < 0.5, "panel reaches a true zero without a 1px border floor")
  await waitFor(
    () => evaluate(`!document.querySelector(${JSON.stringify(panel)})`),
    "details unmount after close"
  )
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(root)}).getBoundingClientRect().height`
    ),
    closedHeight
  )
  await key("Enter", "Enter", 13)
  await pause(550)
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(trigger)}).getAttribute('aria-expanded')`
    ),
    "true"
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
  await check(panel, { transitionDuration: "0s" })
  await check('[data-slot="collapsible-copy"]', { transitionDuration: "0s" })
  await check(`${trigger} > svg`, { transitionDuration: "0s" })
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth<=innerWidth`),
    true
  )
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-collapsible-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Collapsible: reusable card/copy geometry, delayed copy fade, keyboard/link focus, close intermediate/inert, rapid reversal, true zero height, narrow and reduced motion passed."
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
