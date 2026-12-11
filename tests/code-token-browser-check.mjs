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
  await open("otp-input", '[data-slot="otp-input-slot"]')
  await check('[data-slot="otp-input-group"]', { gap: "8px" })
  await check('[data-slot="otp-input-slot"]', {
    width: "42px",
    height: "48px",
    fontSize: "18px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none"
  })
  assert.equal(
    await evaluate(
      `(() => {const label=document.querySelector('[data-slot=field-label]').getBoundingClientRect();const row=document.querySelector('[data-slot=otp-input]').getBoundingClientRect();return Math.abs(label.left-row.left)<1})()`
    ),
    true
  )
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=otp-input-slot]").length'
    ),
    6
  )
  await evaluate(
    'document.querySelector("[data-slot=otp-input] input").focus()'
  )
  const ringAligned = () =>
    evaluate(
      `(() => {const active=document.querySelector('[data-slot=otp-input-slot][data-active]').getBoundingClientRect();const ring=document.querySelector('[data-slot=otp-focus-ring]').getBoundingClientRect();return Math.abs(active.left-ring.left)<1 && Math.abs(active.top-ring.top)<1 && Math.abs(active.width-ring.width)<1})()`
    )
  await pause(350)
  assert.equal(await ringAligned(), true)
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=otp-focus-ring]").length'
    ),
    1
  )
  await send("Input.insertText", { text: "123456" })
  await waitFor(
    () =>
      evaluate(
        'document.querySelectorAll("[data-slot=otp-input-slot][data-filled]").length===6'
      ),
    "OTP fills"
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=otp-input] input").value'
    ),
    "123456"
  )
  await pause(350)
  assert.equal(await ringAligned(), true)
  for (const key of ["ArrowLeft", "ArrowRight"]) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key,
        code: key,
        windowsVirtualKeyCode: key === "ArrowLeft" ? 37 : 39
      })
    await pause(50)
  }
  await pause(350)
  assert.equal(await ringAligned(), true)
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: "Backspace",
      code: "Backspace",
      windowsVirtualKeyCode: 8
    })
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=otp-input] input").value'
    ),
    "12345"
  )
  await send("Input.insertText", { text: "a" })
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=otp-input] input").value'
    ),
    "12345"
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 340,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await check('[data-slot="otp-input-slot"]', { height: "44px" })
  await check('[data-slot="otp-input-group"]', { gap: "6px" })
  await pause(300)
  const otpScreenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-otp-narrow.png",
    Buffer.from(otpScreenshot.data, "base64")
  )
  assert.equal(await ringAligned(), true)
  await evaluate(
    'document.querySelector("[data-slot=otp-input] input").setAttribute("aria-invalid","true")'
  )
  await pause(200)
  assert.equal(
    await evaluate(
      `(() => {const ring=document.querySelector('[data-slot=otp-focus-ring]');const probe=document.createElement('i');probe.style.color='var(--danger)';ring.parentElement.append(probe);const danger=getComputedStyle(probe).color;probe.remove();return getComputedStyle(ring).borderColor===danger})()`
    ),
    true
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await check('[data-slot="otp-focus-ring"]', { transitionDuration: "0s" })
  await evaluate('document.querySelector("[data-slot=otp-input] input").blur()')
  await pause(50)
  await check('[data-slot="otp-focus-ring"]', { opacity: "0" })
  await evaluate(
    'document.querySelector("[data-slot=otp-input] input").focus()'
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "forced-colors", value: "active" }]
  })
  await check('[data-slot="otp-focus-ring"]', { display: "none" })
  await check('[data-slot="otp-input-slot"][data-active]', {
    outlineWidth: "2px",
    outlineStyle: "solid"
  })
  await send("Emulation.setEmulatedMedia", { features: [] })
  await open("token-input", '[data-slot="token-input-editor"]')
  await check('[data-slot="token-input-editor"]', {
    paddingTop: "7px",
    paddingLeft: "12px",
    fontSize: "16px",
    lineHeight: "28px",
    borderWidth: "1px",
    boxShadow: "rgba(0, 0, 0, 0) 0px 0px 0px 6px"
  })
  await evaluate(
    'document.querySelector("[data-slot=token-input-editor]").focus()'
  )
  await send("Input.insertText", { text: "@hollis" })
  await waitFor(
    () => evaluate('!!document.querySelector("[data-slot=trigger-menu-item]")'),
    "Mention suggestion"
  )
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 13,
      ...(type === "keyDown" ? { text: "\r" } : {})
    })
  await waitFor(
    () => evaluate('!!document.querySelector("[data-slot=token-input-token]")'),
    "Mention inserted"
  )
  await check('[data-slot="token-input-token"]', {
    minHeight: "28px",
    fontSize: "14px",
    borderWidth: "1px",
    borderRadius: "999px"
  })
  await check('[data-slot="token-input-token-remove"]', {
    width: "22px",
    height: "22px"
  })
  await evaluate(`(() => {
    const host = document.querySelector('[data-slot="token-input-host"]');
    const range = document.createRange();
    range.selectNode(host);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  })()`)
  await waitFor(
    () => evaluate(`(() => {
      const token = document.querySelector('[data-slot="token-input-token"][data-selected]');
      const ring = document.querySelector('[data-slot="token-selection-ring"][data-shown]');
      if (!token || !ring || getComputedStyle(ring).opacity !== "1") return false;
      const a = token.getBoundingClientRect();
      const b = ring.getBoundingClientRect();
      return ["left", "top", "width", "height"].every(key => Math.abs(a[key] - b[key]) < 1);
    })()`),
    "Token selection ring aligns with the selected token",
    2500
  )
  const tokenScreenshot = await send("Page.captureScreenshot", {
    format: "png"
  })
  fs.writeFileSync(
    "shots/arc-token-narrow.png",
    Buffer.from(tokenScreenshot.data, "base64")
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await check('[data-slot="token-input-token-remove"]', {
    transitionDuration: "0s"
  })
  await check('[data-slot="token-selection-ring"]', {
    transitionDuration: "0s"
  })
  await click('[data-slot="token-input-token-remove"]')
  await waitFor(
    () => evaluate('!document.querySelector("[data-slot=token-input-token]")'),
    "Token removed"
  )
  await check('[data-slot="token-selection-ring"]', { opacity: "0" })
  assert.deepEqual(browserErrors, [])
  console.log(
    "OTP/Token Input: reference metrics, OTP fill/backspace/digit filtering/mobile size, focus ring/reversal/error/reduced motion/forced colors, mention insertion, selection ring and token geometry passed."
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
