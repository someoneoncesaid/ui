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
const pickerEvents = []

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
    if (message.method === "Page.fileChooserOpened")
      pickerEvents.push(message.params)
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
  await open("file-input", '[data-slot="file-input-dropzone"]')
  await check('[data-slot="file-input-dropzone"]', {
    minHeight: "92px",
    padding: "16px",
    borderWidth: "1px",
    borderStyle: "dashed",
    borderRadius: "26px",
    gap: "12px",
    boxShadow: "none"
  })
  await check('[data-slot="file-input-dropzone"] > p', {
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "19.6px"
  })
  await check('[data-slot="file-input-trigger"]', {
    fontSize: "12px",
    fontWeight: "500"
  })
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=file-input-trigger]")[1].disabled'
    ),
    true
  )
  await check('[data-slot="file-input-dropzone"][data-disabled]', {
    opacity: "0.52"
  })
  await send("Page.setInterceptFileChooserDialog", { enabled: true })
  const points = await evaluate(
    `(() => {const zone=document.querySelector('[data-slot=file-input-dropzone]');const box=zone.getBoundingClientRect();const copy=zone.querySelector('p').getBoundingClientRect();const icon=zone.querySelector('svg').getBoundingClientRect();return [{x:icon.left+12,y:icon.top+12},{x:copy.left+copy.width/2,y:copy.top+copy.height/2},{x:box.left+8,y:box.top+8}]})()`
  )
  for (const point of points) {
    const before = pickerEvents.length
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point })
    await send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      ...point,
      button: "left",
      buttons: 1,
      clickCount: 1
    })
    await send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      ...point,
      button: "left",
      buttons: 0,
      clickCount: 1
    })
    await waitFor(
      () => pickerEvents.length > before,
      "Whole-zone picker activation"
    )
    await send("DOM.setFileInputFiles", {
      backendNodeId: pickerEvents.at(-1).backendNodeId,
      files: []
    })
  }
  await evaluate(
    'document.querySelector("[data-slot=file-input-trigger]").focus()'
  )
  for (const [key, code, windowsVirtualKeyCode, text] of [
    ["Enter", "Enter", 13, "\r"],
    [" ", "Space", 32, " "]
  ]) {
    const beforeKey = pickerEvents.length
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key,
        code,
        windowsVirtualKeyCode,
        ...(type === "keyDown" ? { text } : {})
      })
    await waitFor(
      () => pickerEvents.length > beforeKey,
      "Keyboard picker activation"
    )
    await send("DOM.setFileInputFiles", {
      backendNodeId: pickerEvents.at(-1).backendNodeId,
      files: []
    })
  }
  const disabled = await evaluate(
    `(() => {const box=document.querySelectorAll('[data-slot=file-input-dropzone]')[1].getBoundingClientRect();return {x:box.left+20,y:box.top+20}})()`
  )
  const beforeDisabled = pickerEvents.length
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...disabled,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...disabled,
    button: "left",
    buttons: 0,
    clickCount: 1
  })
  await pause(100)
  assert.equal(pickerEvents.length, beforeDisabled)
  await send("Page.setInterceptFileChooserDialog", { enabled: false })
  await evaluate(
    `(() => {const transfer=new DataTransfer();transfer.items.add(new File(['alignment sample'],'alignment.txt',{type:'text/plain'}));transfer.items.add(new File(['second sample'],'second.txt',{type:'text/plain'}));const input=document.querySelector('input[type=file]');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))})()`
  )
  await waitFor(
    () =>
      evaluate(
        'document.querySelectorAll("[data-slot=file-input-item]").length===2'
      ),
    "Files selected"
  )
  const entering = await evaluate(
    `(() => {const frame=document.querySelector('[data-slot=file-input-frame]');const animations=frame.getAnimations({subtree:true});for(const animation of animations){animation.pause();animation.currentTime=100}const height=frame.getBoundingClientRect().height;const target=frame.querySelector('[data-slot=file-input-list]').getBoundingClientRect().height;const opacity=Number(getComputedStyle(frame.querySelector('[data-slot=file-input-item]')).opacity);return {running:animations.length>0,partialHeight:height>0&&height<target,partialOpacity:opacity>0&&opacity<1}})()`
  )
  assert.deepEqual(entering, {
    running: true,
    partialHeight: true,
    partialOpacity: true
  })
  await evaluate(
    `document.querySelector('[data-slot=file-input-frame]').getAnimations({subtree:true}).forEach(animation=>animation.finish())`
  )
  await pause(50)
  await check('[data-slot="file-input-item"]', {
    borderWidth: "1px",
    borderRadius: "18px",
    gap: "12px",
    marginTop: "6px",
    paddingLeft: "12px"
  })
  await check('[data-slot="file-input-copy"] > strong', {
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "19.6px"
  })
  await check('[data-slot="file-input-size"]', {
    fontSize: "12px",
    lineHeight: "16.8px"
  })
  await check('[data-slot="file-input-item-remove"]', {
    width: "26px",
    height: "26px"
  })
  await click('[data-slot="file-input-item-remove"]')
  await waitFor(
    () => evaluate('!!document.querySelector("[data-slot=file-input-exit]")'),
    "File exit snapshot"
  )
  assert.deepEqual(
    await evaluate(
      `(() => {const ghost=document.querySelector('[data-slot=file-input-exit]');return [ghost.inert,ghost.getAttribute('aria-hidden'),ghost.querySelectorAll('[id]').length,getComputedStyle(ghost).pointerEvents]})()`
    ),
    [true, "true", 0, "none"]
  )
  await evaluate(
    `document.querySelector('[data-slot=file-input-frame]').getAnimations({subtree:true}).forEach(animation=>{animation.pause();animation.currentTime=100})`
  )
  assert.equal(
    await evaluate(
      `new DOMMatrix(getComputedStyle(document.querySelector('[data-slot=file-input-list] [data-slot=file-input-item]')).transform).m42>0`
    ),
    true
  )
  await evaluate(
    `document.querySelector('[data-slot=file-input-frame]').getAnimations({subtree:true}).forEach(animation=>animation.finish())`
  )

  await waitFor(
    () =>
      evaluate(
        'document.querySelectorAll("[data-slot=file-input-item]").length===1'
      ),
    "File removed"
  )
  await evaluate(
    `(() => {const transfer=new DataTransfer();transfer.items.add(new File(['dropped'],'dropped.txt',{type:'text/plain'}));const zone=document.querySelector('[data-slot=file-input-dropzone]');zone.dispatchEvent(new DragEvent('dragenter',{dataTransfer:transfer,bubbles:true,cancelable:true}));window.__alignmentDrop=transfer})()`
  )
  await waitFor(
    () =>
      evaluate(
        'document.querySelector("[data-slot=file-input-dropzone]").hasAttribute("data-dragging")'
      ),
    "Dragging state"
  )
  await evaluate(
    `document.querySelector('[data-slot=file-input-dropzone]').dispatchEvent(new DragEvent('drop',{dataTransfer:window.__alignmentDrop,bubbles:true,cancelable:true}));delete window.__alignmentDrop`
  )
  await waitFor(
    () =>
      evaluate(
        'document.querySelectorAll("[data-slot=file-input-item]").length===2'
      ),
    "File dropped"
  )
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await pause(300)
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-file-input-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  await evaluate(
    `(() => {const transfer=new DataTransfer();transfer.items.add(new File(['rapid sample'],'rapid.txt',{type:'text/plain'}));const input=document.querySelector('input[type=file]');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))})()`
  )
  await waitFor(
    () =>
      evaluate(
        'Array.from(document.querySelectorAll("[data-slot=file-input-list] [data-slot=file-input-copy] strong")).some(element=>element.textContent==="rapid.txt")'
      ),
    "Rapid file added"
  )
  for (let index = 0; index < 3; index++) {
    await click(
      '[data-slot="file-input-list"] [data-slot="file-input-item-remove"]'
    )
  }
  await pause(600)
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=file-input-exit]").length'
    ),
    0
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=file-input-frame]").getBoundingClientRect().height'
    ),
    0
  )
  await evaluate(
    `(() => {const transfer=new DataTransfer();transfer.items.add(new File(['restored sample'],'restored.txt',{type:'text/plain'}));const input=document.querySelector('input[type=file]');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))})()`
  )
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=file-input-list] [data-slot=file-input-item]")'
      ),
    "File added after clearing"
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await check('[data-slot="file-input-dropzone"]', { transitionDuration: "0s" })
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=file-input-frame]").getAnimations({subtree:true}).length'
    ),
    0
  )
  await click(
    '[data-slot="file-input-list"] [data-slot="file-input-item-remove"]'
  )
  await pause(50)
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=file-input-exit]").length'
    ),
    0
  )
  await send("Emulation.setEmulatedMedia", { features: [] })
  await evaluate(
    `document.querySelector('[data-slot=file-input-frame]').hidden=true`
  )
  await evaluate(
    `(() => {const transfer=new DataTransfer();transfer.items.add(new File(['hidden sample'],'hidden.txt',{type:'text/plain'}));const input=document.querySelector('input[type=file]');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))})()`
  )
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=file-input-list] [data-slot=file-input-item]")'
      ),
    "Hidden list updated"
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=file-input-frame]").getAnimations({subtree:true}).length'
    ),
    0
  )
  await evaluate(
    `document.querySelector('[data-slot=file-input-frame]').hidden=false`
  )
  await pause(100)
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=file-input-frame]").getAnimations({subtree:true}).length'
    ),
    0
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=file-input-frame]").style.height'
    ),
    ""
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "File Input: reference dropzone/file row metrics, whole-zone/keyboard picker activation, picker selection, removal, drag/drop, entry/exit/reflow, rapid clearing, disabled and reduced motion passed."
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
