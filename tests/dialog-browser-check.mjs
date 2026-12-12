import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-dialog-"))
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
  await send("Page.navigate", { url: new URL("preview?demo=dialog", url).href })
  await waitFor(
    () => evaluate('!!document.querySelector("[data-slot=dialog-trigger]")'),
    "Dialog trigger"
  )
  const open = () =>
    evaluate('document.querySelector("[data-slot=dialog-trigger]").click()')
  const visible = () =>
    evaluate(
      '!!document.querySelector("[data-slot=dialog-content]")?.checkVisibility()'
    )
  const escape = async () => {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key: "Escape",
        code: "Escape",
        windowsVirtualKeyCode: 27,
      })
  }
  await open()
  await waitFor(visible, "Dialog open")
  const opening = await evaluate(`(() => {
    const panel = document.querySelector('[data-slot="dialog-content"]');
    const style = getComputedStyle(panel);
    return [style.transitionProperty, style.transitionDuration];
  })()`)
  assert.deepEqual(opening, ["opacity, translate, scale", "0.16s, 0.58s, 0.58s"])
  await pause(650)
  const shape = await evaluate(`(() => {
    const element = document.querySelector('[data-slot="dialog-content"]')
    const close = element.querySelector('[data-slot="dialog-close"][aria-label]')
    const description = element.querySelector('[data-slot="dialog-description"]')
    const css = getComputedStyle(element)
    return [element.getBoundingClientRect().width, css.borderRadius, css.borderTopWidth, close.getBoundingClientRect().width, getComputedStyle(description).fontSize]
  })()`)
  assert.deepEqual(shape, [440, "34px", "1px", 32, "14px"])
  for (let i = 0; i < 6; i++) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
      })
    assert.equal(
      await evaluate(
        'document.querySelector("[data-slot=dialog-content]").contains(document.activeElement)'
      ),
      true,
      "focus must stay in Dialog"
    )
  }
  const capture = async (name) => {
    const png = await send("Page.captureScreenshot", { format: "png" })
    fs.writeFileSync(path.join("shots", name), Buffer.from(png.data, "base64"))
  }
  await capture("arc-dialog-light.png")
  await escape()
  await waitFor(
    () =>
      evaluate(
        'document.activeElement === document.querySelector("[data-slot=dialog-trigger]")'
      ),
    "focus restoration"
  )
  await open()
  await pause(650)
  assert.equal(await visible(), true, "reopening during exit must stay open")
  await evaluate(
    'document.querySelector("[data-sink-theme]").dataset.appearance = "dark"'
  )
  await pause(300)
  await capture("arc-dialog-dark.png")
  await escape()
  await waitFor(async () => !(await visible()), "Dialog closes")
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  })
  await open()
  await waitFor(visible, "reduced Dialog open")
  const reduced = await evaluate(
    `(() => { const css = getComputedStyle(document.querySelector('[data-slot="dialog-content"]')); return [css.translate, css.scale]; })()`
  )
  assert.deepEqual(reduced, ["none", "none"])
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await pause(100)
  const fits = await evaluate(
    `(() => { const rect = document.querySelector('[data-slot="dialog-content"]').getBoundingClientRect(); return rect.left >= 0 && rect.right <= innerWidth; })()`
  )
  assert.equal(fits, true)
  await escape()
  await waitFor(async () => !(await visible()), "reduced Dialog closes")
  await send("Emulation.setEmulatedMedia", { features: [] })
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send("Page.navigate", { url: new URL("preview?demo=drawer", url).href })
  await waitFor(
    () => evaluate('!!document.querySelector("[data-slot=drawer-trigger]")'),
    "Drawer trigger"
  )
  await evaluate('document.querySelector("[data-slot=drawer-trigger]").click()')
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=drawer-content]")?.checkVisibility()'
      ),
    "Drawer open"
  )
  await pause(750)
  assert.deepEqual(
    await evaluate(`(() => {
    const content = document.querySelector('[data-slot="drawer-content"]')
    const close = content.querySelector('[data-slot="drawer-close"][aria-label]')
    return [content.getBoundingClientRect().width, getComputedStyle(content).borderTopLeftRadius, close.getBoundingClientRect().width]
  })()`),
    [480, "22px", 32]
  )
  await capture("arc-drawer-desktop.png")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await pause(100)
  assert.deepEqual(
    await evaluate(`(() => {
    const content = document.querySelector('[data-slot="drawer-content"]')
    return [content.getBoundingClientRect().width, getComputedStyle(content).borderTopLeftRadius]
  })()`),
    [378, "18px"]
  )
  await capture("arc-drawer-phone.png")
  await escape()
  await waitFor(
    () =>
      evaluate(
        'document.activeElement === document.querySelector("[data-slot=drawer-trigger]")'
      ),
    "Drawer focus restores"
  )
  await send("Emulation.setEmulatedMedia", { features: [] })
  await send("Page.navigate", { url: new URL("preview?demo=dialog-form", url).href })
  await waitFor(() => evaluate('!!document.querySelector("[data-slot=dialog-trigger]")'), "Dialog form trigger")
  await open()
  await waitFor(visible, "Dialog form opens on mobile")
  await evaluate('document.querySelector("[data-slot=dialog-content] input").select()')
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", { type, key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 })
  await waitFor(() => evaluate(`document.querySelector('[data-slot="dialog-description"] [data-slot="visually-hidden"]')?.textContent === "Enter a title before saving or publishing."`), "Dialog description updates")
  const { nodes } = await send("Accessibility.getFullAXTree")
  const dialog = nodes.find(node => node.role?.value === "dialog" && node.name?.value === "New article")
  assert.equal(dialog?.description?.value, "Enter a title before saving or publishing.")
  assert.deepEqual(browserErrors, [])
  console.log(
    "Dialog/Drawer: Arc dimensions, focus containment/restoration, mid-exit reopening, light/dark screenshots, reduced motion and phone width passed."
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
