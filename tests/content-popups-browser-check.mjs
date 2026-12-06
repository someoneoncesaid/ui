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
  await open("command", '[data-slot="command-input"]')
  await check('[data-slot="command"]', {
    borderWidth: "1px",
    borderRadius: "26px",
    fontSize: "14px"
  })
  await check('[data-slot="command"] > [data-slot="row"]', {
    minHeight: "54px",
    paddingLeft: "14px",
    gap: "10px"
  })
  await check('[data-slot="command-item"]', {
    height: "38px",
    fontSize: "14px",
    fontWeight: "400",
    borderRadius: "8px",
    paddingLeft: "10px"
  })
  await check('[data-slot="command-group-label"]', {
    fontSize: "12px",
    fontWeight: "500",
    lineHeight: "16.8px"
  })
  await evaluate('document.querySelector("[data-slot=command-input]").focus()')
  await send("Input.insertText", { text: "billing" })
  await waitFor(
    () =>
      evaluate(
        `Array.from(document.querySelectorAll('[data-slot=command-item]')).filter(item=>item.checkVisibility()).length===1`
      ),
    "Command filters"
  )
  assert.equal(
    await evaluate(
      `Array.from(document.querySelectorAll('[data-slot=command-item]')).find(item=>item.checkVisibility()).textContent.includes('Billing')`
    ),
    true
  )
  await open("hover-card", '[data-slot="hover-card-trigger"]')
  const trigger = await evaluate(
    `(() => {const box=document.querySelector('[data-slot=hover-card-trigger]').getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...trigger })
  await pause(300)
  assert.equal(
    await evaluate(
      `!!document.querySelector('[data-slot=hover-card-content]')?.checkVisibility()`
    ),
    false
  )
  await waitFor(
    () =>
      evaluate(
        `!!document.querySelector('[data-slot=hover-card-content]')?.checkVisibility()`
      ),
    "Hover card opens"
  )
  await pause(650)
  await check('[data-slot="hover-card-content"]', {
    width: "296px",
    padding: "16px",
    borderWidth: "1px",
    borderRadius: "26px",
    fontSize: "14px",
    lineHeight: "19.6px"
  })
  await check(
    '[data-slot="hover-card-content"] [data-slot="stack"] > p:first-child',
    { fontSize: "16px", fontWeight: "500", lineHeight: "22.4px" }
  )
  assert.equal(
    await evaluate(
      `(() => {const trigger=document.querySelector('[data-slot=hover-card-trigger]').getBoundingClientRect();const card=document.querySelector('[data-slot=hover-card-content]').getBoundingClientRect();return Math.abs(trigger.left-card.left)<1})()`
    ),
    true
  )
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-hover-card.png",
    Buffer.from(screenshot.data, "base64")
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 })
  await pause(400)
  assert.equal(
    await evaluate(
      `!!document.querySelector('[data-slot=hover-card-content]')?.checkVisibility()`
    ),
    false
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Command/Hover Card: reference metrics, filtering, hover delay, open and close passed."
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
