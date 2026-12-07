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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-accordion-"))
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
  await open("accordion", '[data-slot="accordion-trigger"]')
  await pause(500)
  const trigger = '[data-slot="accordion-trigger"]'
  await check(trigger, {
    borderRadius: "0px",
    minHeight: "50px",
    fontSize: "14px",
    fontWeight: "500",
    gap: "20px"
  })
  await check(`${trigger} > svg`, {
    width: "17px",
    height: "17px",
    rotate: "180deg"
  })
  await check('[data-slot="accordion-panel"]', {
    fontSize: "14px",
    lineHeight: "19.6px"
  })
  await check('[data-slot="accordion-copy"]', {
    paddingRight: "32px",
    paddingBottom: "20px"
  })
  const panelId = await evaluate(
    `document.querySelector(${JSON.stringify(trigger)}).getAttribute('aria-controls')`
  )
  const originalHeight = await evaluate(
    `document.getElementById(${JSON.stringify(panelId)}).getBoundingClientRect().height`
  )
  assert.equal(
    await evaluate(
      `document.getElementById(${JSON.stringify(panelId)}).querySelectorAll('[data-slot="accordion-copy"]').length`
    ),
    1
  )
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await waitFor(
    () =>
      evaluate(
        `document.getElementById(${JSON.stringify(panelId)})?.hasAttribute('data-ending-style')`
      ),
    "panel begins closing"
  )
  const closing = await evaluate(
    `(() => {const panel=document.getElementById(${JSON.stringify(panelId)});const animation=panel.getAnimations().find(animation=>animation.transitionProperty==='height');animation.pause();animation.currentTime=100;return {height:panel.getBoundingClientRect().height,inert:panel.hasAttribute('inert')};})()`
  )
  assert(closing.height > 0 && closing.height < originalHeight)
  assert.equal(closing.inert, true)
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).click()`)
  await pause(550)
  assert(
    await evaluate(
      `Math.abs(document.getElementById(${JSON.stringify(panelId)}).getBoundingClientRect().height - ${originalHeight}) < .5`
    )
  )
  assert.equal(
    await evaluate(
      `document.getElementById(${JSON.stringify(panelId)}).hasAttribute('inert')`
    ),
    false
  )
  await evaluate(`document.querySelector(${JSON.stringify(trigger)}).focus()`)
  await key("ArrowDown", "ArrowDown", 40)
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelectorAll(${JSON.stringify(trigger)})[1]`
    ),
    true
  )
  await key("Enter", "Enter", 13)
  await pause(500)
  assert.equal(
    await evaluate(
      `document.querySelectorAll(${JSON.stringify(trigger)})[1].getAttribute('aria-expanded')`
    ),
    "true"
  )
  assert.equal(
    await evaluate(
      `document.querySelector(${JSON.stringify(trigger)}).getAttribute('aria-expanded')`
    ),
    "false"
  )
  await key("End", "End", 35)
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelectorAll(${JSON.stringify(trigger)})[2]`
    ),
    true
  )
  await key("Home", "Home", 36)
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelector(${JSON.stringify(trigger)})`
    ),
    true
  )
  await key("ArrowUp", "ArrowUp", 38)
  assert.equal(
    await evaluate(
      `document.activeElement === document.querySelectorAll(${JSON.stringify(trigger)})[2]`
    ),
    true
  )
  await evaluate(
    `document.querySelectorAll(${JSON.stringify(trigger)})[3].click()`
  )
  assert.equal(
    await evaluate(
      `document.querySelectorAll(${JSON.stringify(trigger)})[3].getAttribute('aria-expanded')`
    ),
    "false"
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
  await pause(100)
  await check('[data-slot="accordion-copy"]', { transitionDuration: "0s" })
  await check(`${trigger} > svg`, { transitionDuration: "0s" })
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth<=innerWidth`),
    true
  )
  const shot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-accordion-narrow.png",
    Buffer.from(shot.data, "base64")
  )
  await evaluate(
    `document.querySelector('[data-slot="accordion-label"]').textContent='Alongunbrokenquestionwithoutspaces'.repeat(4)`
  )
  const wrapping = await evaluate(
    `(() => {const trigger=document.querySelector(${JSON.stringify(trigger)});const label=trigger.querySelector('[data-slot="accordion-label"]').getBoundingClientRect();const icon=trigger.querySelector('svg').getBoundingClientRect();return {right:label.right,iconLeft:icon.left,scrollWidth:document.documentElement.scrollWidth};})()`
  )
  assert(wrapping.right <= wrapping.iconLeft && wrapping.scrollWidth <= 390)
  assert.deepEqual(browserErrors, [])
  console.log(
    "Accordion: public items copy/metrics, closing intermediate height/inert, rapid reversal, keyboard/disabled, narrow layout and reduced motion passed."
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
