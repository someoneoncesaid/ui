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
  await open("tree", '[data-slot="tree-label"]')
  await check('[data-slot="tree"]', {
    fontSize: "14px",
    borderRadius: "16px",
    borderWidth: "1px",
    paddingTop: "6px",
    paddingLeft: "8px",
    boxShadow: "none"
  })
  await check('[data-slot="tree-label"]', {
    height: "36px",
    fontSize: "14px",
    fontWeight: "400",
    borderRadius: "10px",
    paddingLeft: "10px"
  })
  const first = () =>
    evaluate(
      'document.querySelector("[role=treeitem]").getAttribute("aria-expanded")'
    )
  await evaluate('document.querySelector("[role=treeitem]").focus()')
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: "ArrowRight",
      code: "ArrowRight",
      windowsVirtualKeyCode: 39
    })
  await waitFor(async () => (await first()) === "true", "Tree expands")
  const indentation = await evaluate(
    `(() => {const labels=Array.from(document.querySelectorAll('[data-slot=tree-label]'));return labels.map(label=>[label.textContent,getComputedStyle(label).paddingInlineStart])})()`
  )
  assert.equal(
    indentation.some(
      ([label, padding]) => label.includes("layout.tsx") && padding === "50px"
    ),
    true
  )
  await pause(450)
  await check('[data-slot="tree-group"]', { overflow: "visible" })
  const selectedAligned = () =>
    evaluate(
      `(() => {const label=document.querySelector('[data-slot=tree-label][data-selected]');if(!label)return false;const row=label.getBoundingClientRect();const mark=document.querySelector('[data-slot=tree-selection]').getBoundingClientRect();return Math.abs(row.left-mark.left)<1&&Math.abs(row.top-mark.top)<1&&Math.abs(row.width-mark.width)<1})()`
    )
  await evaluate(
    'document.querySelectorAll("[data-slot=tree-label]")[1].click()'
  )
  await pause(500)
  assert.equal(await selectedAligned(), true)
  await evaluate(
    'document.querySelectorAll("[data-slot=tree-label]")[2].click()'
  )
  await pause(60)
  assert.equal(
    await evaluate(
      `(() => {const row=document.querySelector('[data-slot=tree-label][data-selected]').getBoundingClientRect();const mark=document.querySelector('[data-slot=tree-selection]').getBoundingClientRect();return mark.top<row.top-1})()`
    ),
    true
  )
  await evaluate(
    'document.querySelectorAll("[data-slot=tree-label]")[1].click()'
  )
  await pause(500)
  assert.equal(await selectedAligned(), true)
  await evaluate('document.querySelector("[role=treeitem]").focus()')
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: "ArrowLeft",
      code: "ArrowLeft",
      windowsVirtualKeyCode: 37
    })
  await pause(40)
  await check('[data-slot="tree-selection"]', { opacity: "0" })
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: "ArrowRight",
      code: "ArrowRight",
      windowsVirtualKeyCode: 39
    })
  await pause(500)
  const reopened = await evaluate(
    `(() => {const box=document.querySelectorAll('[data-slot=tree-label]')[2].getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...reopened })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...reopened,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...reopened,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await pause(500)
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=tree-label]")[2].hasAttribute("data-selected")'
    ),
    true
  )
  assert.equal(await selectedAligned(), true)
  const treeScreenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-tree.png",
    Buffer.from(treeScreenshot.data, "base64")
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await evaluate('document.querySelector("[role=treeitem]").focus()')
  for (const type of ["keyDown", "keyUp"])
    await send("Input.dispatchKeyEvent", {
      type,
      key: "ArrowLeft",
      code: "ArrowLeft",
      windowsVirtualKeyCode: 37
    })
  await pause(50)
  assert.equal(
    await evaluate(
      '!!document.querySelector("[data-slot=tree-group]")?.checkVisibility()'
    ),
    false
  )
  await send("Emulation.setEmulatedMedia", { features: [] })
  await open("scroll-area", '[data-slot="scroll-area-viewport"]')
  await check('[data-slot="scroll-area-scrollbar"]', {
    width: "11px",
    padding: "0px"
  })
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=scroll-area-thumb]"),"::after").width'
    ),
    "5px"
  )
  const box = await evaluate(
    `(() => {const box=document.querySelector('[data-slot=scroll-area]').getBoundingClientRect();return {x:box.left+20,y:box.top+20}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...box })
  await pause(250)
  await check('[data-slot="scroll-area-scrollbar"]', { opacity: "1" })
  await evaluate(
    'document.querySelector("[data-slot=scroll-area-viewport]").scrollTop=100'
  )
  await pause(100)
  const mask = await evaluate(
    'getComputedStyle(document.querySelector("[data-slot=scroll-area-viewport]")).maskImage'
  )
  assert.equal(mask.includes("28px"), true, mask)
  const bar = await evaluate(
    `(() => {const box=document.querySelector('[data-slot=scroll-area-scrollbar]').getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+20}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...bar })
  await pause(200)
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=scroll-area-thumb]"),"::after").width'
    ),
    "7px"
  )
  const thumb = await evaluate(
    `(() => {const box=document.querySelector('[data-slot=scroll-area-thumb]').getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2}})()`
  )
  const before = await evaluate(
    'document.querySelector("[data-slot=scroll-area-viewport]").scrollTop'
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...thumb })
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...thumb,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: thumb.x,
    y: thumb.y + 35,
    buttons: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: thumb.x,
    y: thumb.y + 35,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await pause(150)
  assert.equal(
    (await evaluate(
      'document.querySelector("[data-slot=scroll-area-viewport]").scrollTop'
    )) > before,
    true
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await check('[data-slot="scroll-area-scrollbar"]', {
    transitionDuration: "0s"
  })
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-scroll-area.png",
    Buffer.from(screenshot.data, "base64")
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 })
  await pause(500)
  await check('[data-slot="scroll-area-scrollbar"]', { opacity: "1" })
  await waitFor(
    () =>
      evaluate(
        'getComputedStyle(document.querySelector("[data-slot=scroll-area-scrollbar]")).opacity==="0"'
      ),
    "Scrollbar hides",
    2500
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Tree/Scroll Area: reference metrics, branch expansion/reversal/reopening, shared selection/position/reversal, indentation, scrollbar visibility/thickness, edge fade, thumb drag, hide delay and reduced motion passed."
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
