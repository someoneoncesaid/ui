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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-progress-"))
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
  await open("progress", '[data-slot="progress"]')
  const root = '[data-slot="progress"]'
  const track = '[data-slot="progress-track"]'
  const indicator = "[data-progress-motion]"
  await check(track, { height: "7px", borderTopWidth: "1px" })
  await check('[data-slot="progress-label"]', {
    fontSize: "14px",
    fontWeight: "400"
  })
  await check('[data-slot="progress-value"]', { fontSize: "14px" })
  async function click(label) {
    await evaluate(
      `Array.from(document.querySelectorAll('button')).find(button=>button.textContent.trim()===${JSON.stringify(label)}).click()`
    )
  }
  async function read() {
    return evaluate(
      `(() => {const root=document.querySelector('${root}');const track=document.querySelector('${track}');const fill=document.querySelector('${indicator}');const box=track.getBoundingClientRect();const rect=fill.getBoundingClientRect();const distance=getComputedStyle(track).direction==='rtl'?box.right-track.clientLeft-rect.left:rect.right-box.left-track.clientLeft;return {count:parseInt(document.querySelector('[data-slot="progress-count"]').textContent),visible:distance/rect.width*100,fillWidth:rect.width,trackWidth:track.clientWidth,value:root.getAttribute('aria-valuenow')};})()`
    )
  }
  await pause(500)
  assert.equal((await read()).count, 60)
  assert(Math.abs((await read()).fillWidth - (await read()).trackWidth) < 1)
  await click("Increase")
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('${indicator}').getAnimations().some(animation=>animation.transitionProperty==='translate')`
      ),
    "fill transition"
  )
  await evaluate(
    `(() => {const animation=document.querySelector('${indicator}').getAnimations().find(animation=>animation.transitionProperty==='translate');animation.pause();animation.currentTime=100;})()`
  )
  await pause(40)
  const middle = await read()
  assert.equal(middle.value, "80")
  assert(middle.visible > 60 && middle.visible < 80, JSON.stringify(middle))
  assert(Math.abs(middle.count - middle.visible) <= 1, JSON.stringify(middle))
  await click("Decrease")
  await pause(550)
  assert.equal((await read()).count, 60)
  assert(Math.abs((await read()).visible - 60) < 0.1)
  await click("Increase")
  await pause(450)
  await click("Increase")
  await pause(650)
  assert.equal((await read()).count, 100)
  await check('[data-slot="progress-done"] > svg', {
    width: "14px",
    height: "14px"
  })
  await click("Indeterminate")
  await pause(60)
  assert.equal((await read()).value, null)
  await check(indicator, { animationName: "progress-sweep" })
  await click("Increase")
  await pause(550)
  assert.equal((await read()).count, 20)
  await evaluate(`document.querySelector('${root}').dir='rtl'`)
  await pause(450)
  await click("Increase")
  await pause(550)
  assert.equal((await read()).count, 40)
  assert(Math.abs((await read()).visible - 40) < 0.1)
  await click("Increase")
  await pause(40)
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await pause(40)
  assert.equal((await read()).count, 60)
  assert(Math.abs((await read()).visible - 60) < 0.1)
  await check(indicator, { transitionDuration: "0s" })
  await click("Indeterminate")
  await check(indicator, { animationName: "none" })
  await click("Increase")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth<=innerWidth`),
    true
  )
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-progress-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Progress: geometry, counted intermediate fill, semantic target, reversal, completion, indeterminate recovery, RTL, reduced motion and narrow viewport passed."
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
