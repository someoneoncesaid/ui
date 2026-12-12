import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const url =
  process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/components/calendar"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-calendar-"))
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
    "about:blank",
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
        ...(targetSession ? { sessionId: targetSession } : {}),
      })
    )
  })
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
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
  await send("Page.enable")
  await send("Runtime.enable")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send("Page.navigate", { url })
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=calendar-viewport][data-disc]")'
      ),
    "calendar"
  )
  const click = async (selector) => {
    assert.equal(
      await evaluate(
        `(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) return false; element.click(); return true })()`
      ),
      true
    )
  }
  await waitFor(
    () => evaluate('document.querySelectorAll("[data-slot=calendar]").length >= 5'),
    "Calendar demos load"
  )
  assert.equal(await evaluate(`(() => {
    const days = document.querySelectorAll('[data-slot="calendar"] [data-slot="calendar-day"]');
    const weekdays = document.querySelectorAll('[data-slot="calendar"] [data-slot="calendar-weekday"]');
    return [...days]
      .every(day => /^\\p{Decimal_Number}+$/u.test(day.textContent.trim())) &&
      [...weekdays]
        .every(day => !/^(星期|周)/.test(day.textContent.trim()));
  })()`), true, "Calendar demos use numeric dates and compact weekday labels")
  await click('[data-slot="calendar-day"][data-value="2026-12-15"]')
  await pause(500)
  const aligned = await evaluate(`(() => {
    const disc = document.querySelector('[data-slot="calendar-disc"]').getBoundingClientRect()
    const day = document.querySelector('[data-slot="calendar-day"][data-selected]').getBoundingClientRect()
    return Math.abs(disc.x - day.x) < 1 && Math.abs(disc.y - day.y) < 1
  })()`)
  assert.equal(aligned, true, "selection disc must land on its selected day")
  await click('[data-slot="calendar-next"]')
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=calendar-outgoing]").length'
    ),
    1
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=calendar-outgoing]").inert'
    ),
    true
  )
  await click('[data-slot="calendar-next"]')
  await click('[data-slot="calendar-previous"]')
  await waitFor(
    () => evaluate('!document.querySelector("[data-slot=calendar-outgoing]")'),
    "rapid reversal completes"
  )
  await click('[data-slot="calendar-today"]')
  assert.equal(
    await evaluate(
      '!!document.querySelector("[data-slot=calendar-day][data-today][data-selected]")'
    ),
    true,
    "Today selects local today"
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  })
  await pause(50)
  await click('[data-slot="calendar-next"]')
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=calendar-outgoing]").length'
    ),
    0
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Calendar: selection disc, inert outgoing month, rapid reversal, Today and reduced motion passed."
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
    retryDelay: 100,
  })
}
