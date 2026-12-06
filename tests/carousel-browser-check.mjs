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
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-carousel-"))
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
  await open("carousel", '[data-slot="carousel-viewport"]')
  await waitFor(
    () =>
      evaluate(
        `document.querySelectorAll('[data-slot="carousel-indicator"]').length === 5 && !!document.querySelector('[data-slot="carousel-indicator"][data-selected]')`
      ),
    "carousel measures pages"
  )
  await pause(650)
  await check('[data-slot="carousel"]', { width: "448px", gap: "16px" })
  await check('[data-slot="carousel-viewport"]', { borderRadius: "26px" })
  await check('[data-slot="carousel-next"]', {
    width: "36px",
    height: "36px",
    borderTopWidth: "1px",
    boxShadow: "none"
  })
  await check('[data-slot="carousel-next"] svg', {
    width: "18px",
    height: "18px"
  })
  await check('[data-slot="carousel-indicator"]', { height: "36px" })
  const first = await evaluate(
    `(() => {const viewport=document.querySelector('[data-slot="carousel-viewport"]').getBoundingClientRect();const slides=[...document.querySelectorAll('[data-slot="carousel-item"]')];return {center:viewport.left+viewport.width/2,slideCenter:(()=>{const rect=slides[0].getBoundingClientRect();return rect.left+rect.width/2})(),scale:getComputedStyle(slides[0].firstElementChild).scale,opacity:getComputedStyle(slides[0]).opacity,neighborScale:getComputedStyle(slides[1].firstElementChild).scale,neighborOpacity:getComputedStyle(slides[1]).opacity};})()`
  )
  assert(Math.abs(first.center - first.slideCenter) < 1)
  assert.equal(first.scale, "1")
  assert.equal(first.opacity, "1")
  assert(Math.abs(Number(first.neighborScale) - 0.9) < 0.001)
  assert(Math.abs(Number(first.neighborOpacity) - 0.5) < 0.001)
  await check(
    '[data-slot="carousel-indicator"][data-selected] [data-slot="carousel-dot"]',
    { width: "22px", height: "6px" }
  )
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="carousel-previous"]').getAttribute('aria-disabled')`
    ),
    "true"
  )
  await evaluate(
    `document.querySelector('[data-slot="carousel-next"]').click()`
  )
  await waitFor(
    () =>
      evaluate(
        `document.querySelectorAll('[data-slot="carousel-indicator"]')[1].hasAttribute('data-selected')`
      ),
    "next selects second"
  )
  await pause(650)
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="carousel-item"]')[1].hasAttribute('data-active')`
    ),
    true
  )
  await evaluate(
    `document.querySelectorAll('[data-slot="carousel-indicator"]')[1].focus()`
  )
  await key("End", "End", 35)
  await pause(650)
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="carousel-indicator"]')[4].hasAttribute('data-selected')`
    ),
    true
  )
  assert.equal(
    await evaluate(
      `document.querySelector('[data-slot="carousel-next"]').getAttribute('aria-disabled')`
    ),
    "true"
  )
  async function assertStableLast() {
    const frames = await evaluate(
      `new Promise(resolve => {const positions=[];const viewport=document.querySelector('[data-slot="carousel-viewport"]');const slide=document.querySelectorAll('[data-slot="carousel-item"]')[4];function sample(){const rect=slide.getBoundingClientRect();const card=slide.firstElementChild.getBoundingClientRect();positions.push({x:rect.left,width:rect.width,cardX:card.left,cardWidth:card.width,scroll:viewport.scrollLeft});if(positions.length<90)requestAnimationFrame(sample);else resolve(positions);}requestAnimationFrame(sample);})`
    )
    const ranges = Object.fromEntries(
      ["x", "width", "cardX", "cardWidth", "scroll"].map((field) => [
        field,
        Math.max(...frames.map((frame) => frame[field])) -
          Math.min(...frames.map((frame) => frame[field]))
      ])
    )
    assert(
      Object.values(ranges).every((range) => range < 0.5),
      `last slide must settle without jitter: ${JSON.stringify(ranges)}`
    )
  }
  await assertStableLast()
  const endPoint = await evaluate(
    `(() => {const rect=document.querySelector('[data-slot="carousel-viewport"]').getBoundingClientRect();return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    ...endPoint,
    deltaX: 500,
    deltaY: 0
  })
  await pause(800)
  await assertStableLast()
  await key("Home", "Home", 36)
  await pause(650)
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="carousel-indicator"]')[0].hasAttribute('data-selected')`
    ),
    true
  )
  const viewport = await evaluate(
    `(() => {const rect=document.querySelector('[data-slot="carousel-viewport"]').getBoundingClientRect();return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...viewport })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...viewport,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  for (let step = 1; step <= 8; step++)
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: viewport.x - step * 28,
      y: viewport.y,
      buttons: 1
    })
  await pause(100)
  const intermediate = await evaluate(
    `(() => {const slide=document.querySelector('[data-slot="carousel-item"]');return {scale:Number(getComputedStyle(slide.firstElementChild).scale),opacity:Number(getComputedStyle(slide).opacity)};})()`
  )
  assert(intermediate.scale > 0.9 && intermediate.scale < 1)
  assert(intermediate.opacity > 0.5 && intermediate.opacity < 1)
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: viewport.x - 224,
    y: viewport.y,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await pause(800)
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot="carousel-indicator"]')[0].hasAttribute('data-selected')`
    ),
    false
  )
  await evaluate(
    `document.querySelectorAll('[data-slot="carousel-indicator"]')[3].click()`
  )
  await pause(40)
  await evaluate(
    `document.querySelectorAll('[data-slot="carousel-indicator"]')[1].click()`
  )
  await pause(750)
  const reversed = await evaluate(
    `(() => {const viewport=document.querySelector('[data-slot="carousel-viewport"]').getBoundingClientRect();const slide=document.querySelectorAll('[data-slot="carousel-item"]')[1].getBoundingClientRect();return Math.abs(viewport.left+viewport.width/2-slide.left-slide.width/2);})()`
  )
  assert(reversed < 1, "rapid reverse settles at the latest selected slide")
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await pause(300)
  assert.equal(
    await evaluate(`document.documentElement.scrollWidth <= innerWidth`),
    true
  )
  const controls = await evaluate(
    `(() => {const next=document.querySelector('[data-slot="carousel-next"]').getBoundingClientRect();const root=document.querySelector('[data-slot="carousel"]').getBoundingClientRect();return {right:next.right,rootRight:root.right};})()`
  )
  assert(controls.right <= controls.rootRight + 1)
  await evaluate(
    `document.querySelectorAll('[data-slot="carousel-indicator"]')[4].click()`
  )
  await pause(750)
  await assertStableLast()
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await check('[data-slot="carousel-next"]', { transitionDuration: "0s" })
  await evaluate(
    `document.querySelectorAll('[data-slot="carousel-indicator"]')[0].click()`
  )
  await pause(50)
  const reducedPosition = await evaluate(
    `(() => {const viewport=document.querySelector('[data-slot="carousel-viewport"]').getBoundingClientRect();const slide=document.querySelector('[data-slot="carousel-item"]').getBoundingClientRect();return Math.abs(viewport.left+viewport.width/2-slide.left-slide.width/2);})()`
  )
  assert(
    reducedPosition < 1,
    "reduced motion moves directly to the selected slide"
  )
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-carousel-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Carousel: centered slide, continuous dim/scale, controls and dots, keyboard boundaries, pointer drag, rapid reversal, stable last slide (desktop/wheel/narrow), narrow layout and reduced motion passed."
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
