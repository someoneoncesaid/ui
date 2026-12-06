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
  async function key(key, code, windowsVirtualKeyCode) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key,
        code,
        windowsVirtualKeyCode
      })
  }
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }]
  })
  await open("menubar", '[data-slot="menubar"]')
  await check('[data-slot="menubar"]', {
    borderWidth: "1px",
    borderRadius: "18px",
    padding: "3px",
    boxShadow: "none"
  })
  await check('[data-slot="menubar"] [data-slot="menu-trigger"]', {
    height: "36px",
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "19.6px",
    borderRadius: "14px"
  })
  await evaluate(
    'document.querySelector("[data-slot=menubar] [data-slot=menu-trigger]").focus()'
  )
  await key("ArrowDown", "ArrowDown", 40)
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=menu-content]")?.checkVisibility()'
      ),
    "Menubar opens"
  )
  await check('[data-slot="menu-item"]', {
    fontSize: "14px",
    fontWeight: "400",
    minHeight: "36px"
  })
  await key("Escape", "Escape", 27)
  await pause(250)
  assert.equal(
    await evaluate(
      'document.activeElement===document.querySelector("[data-slot=menubar] [data-slot=menu-trigger]")'
    ),
    true
  )
  await key("ArrowRight", "ArrowRight", 39)
  assert.equal(
    await evaluate(
      'document.activeElement===document.querySelectorAll("[data-slot=menubar] [data-slot=menu-trigger]")[1]'
    ),
    true
  )
  await open("navigation-menu", '[data-slot="navigation-menu-trigger"]')
  await check('[data-slot="navigation-menu"]', {
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none"
  })
  await check('[data-slot="navigation-menu-trigger"]', {
    height: "36px",
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "19.6px"
  })
  await evaluate(
    'document.querySelector("[data-slot=navigation-menu-trigger]").focus()'
  )
  await key("ArrowDown", "ArrowDown", 40)
  await waitFor(
    () =>
      evaluate(
        '!!document.querySelector("[data-slot=navigation-menu-content]")?.checkVisibility()'
      ),
    "Navigation panel opens"
  )
  await check('[data-slot="navigation-menu-viewport"]', {
    borderWidth: "1px",
    borderRadius: "26px"
  })
  await check(
    '[data-slot="navigation-menu-content"] [data-slot="navigation-menu-link"]:not([data-variant="featured"])',
    {
      fontSize: "14px",
      fontWeight: "400",
      minHeight: "36px",
      lineHeight: "19.6px"
    }
  )
  await check('[data-slot="navigation-menu-content"] [data-slot="hint"]', {
    fontSize: "12px",
    lineHeight: "16.8px"
  })
  await pause(650)
  await check('[data-slot="navigation-menu-content"]', { opacity: "1" })
  await evaluate(
    `(() => {const tree=document.body;window.__navigationPeak=tree.querySelectorAll('[data-slot=navigation-menu-content]').length;window.__navigationWatch=new MutationObserver(()=>{window.__navigationPeak=Math.max(window.__navigationPeak,tree.querySelectorAll('[data-slot=navigation-menu-content]').length)});window.__navigationWatch.observe(tree,{subtree:true,childList:true})})()`
  )
  const switchPoint = await evaluate(
    `(() => {const box=document.querySelectorAll('[data-slot=navigation-menu-trigger]')[1].getBoundingClientRect();return {x:box.left+box.width/2,y:box.top+box.height/2}})()`
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...switchPoint })
  await pause(600)
  const switchState = await evaluate(
    `(() => {window.__navigationWatch.disconnect();const peak=window.__navigationPeak;delete window.__navigationWatch;delete window.__navigationPeak;return {peak,panels:Array.from(document.querySelectorAll('[data-slot=navigation-menu-content]'),element=>({popover:element.hasAttribute('popover'),parent:element.parentElement.dataset.slot,transition:getComputedStyle(element).transitionDuration,text:element.textContent.slice(0,20)}))}})()`
  )
  assert.equal(switchState.peak >= 2, true, JSON.stringify(switchState))
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=navigation-menu-content]").length'
    ),
    1
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=navigation-menu-content]").textContent.includes("Alert Dialog")'
    ),
    true
  )
  await evaluate(
    'document.querySelector("[data-slot=navigation-menu-content] [data-slot=navigation-menu-link]").focus()'
  )
  await key("Escape", "Escape", 27)
  await pause(250)
  assert.equal(
    await evaluate(
      'document.activeElement===document.querySelectorAll("[data-slot=navigation-menu-trigger]")[1]'
    ),
    true
  )
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 })
  await evaluate(
    'document.querySelectorAll("[data-slot=navigation-menu-trigger]")[1].click()'
  )
  await pause(600)
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  })
  await pause(500)
  assert.equal(
    await evaluate(
      `(() => {const box=document.querySelector('[data-slot=navigation-menu-viewport]').getBoundingClientRect();return box.left>=0&&box.right<=390})()`
    ),
    true
  )
  const screenshot = await send("Page.captureScreenshot", { format: "png" })
  fs.writeFileSync(
    "shots/arc-navigation-narrow.png",
    Buffer.from(screenshot.data, "base64")
  )
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }]
  })
  await check('[data-slot="navigation-menu-trigger"] > svg', {
    transitionDuration: "0s"
  })
  await check('[data-slot="navigation-menu-viewport"]', {
    transitionProperty: "opacity"
  })
  await key("Escape", "Escape", 27)
  await pause(20)
  const ending = await evaluate(
    `(() => {const viewport=document.querySelector('[data-slot=navigation-menu-viewport]');if(!viewport)return null;const style=getComputedStyle(viewport);return [style.scale,style.translate]})()`
  )
  if (ending) assert.deepEqual(ending, ["none", "none"])
  await evaluate(
    'document.querySelector("[data-slot=navigation-menu-trigger]").focus()'
  )
  for (let index = 0; index < 3; index++)
    await key("ArrowRight", "ArrowRight", 39)
  await pause(150)
  assert.equal(
    await evaluate(
      `(() => {const list=document.querySelector('[data-slot=navigation-menu-list]');const view=list.getBoundingClientRect();const item=document.activeElement.getBoundingClientRect();return list.scrollWidth>list.clientWidth&&list.scrollLeft>0&&item.left>=view.left-1&&item.right<=view.right+1})()`
    ),
    true
  )
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=navigation-menu-list]").scrollTop'
    ),
    0
  )
  assert.deepEqual(browserErrors, [])
  console.log(
    "Navigation/Menubar: reference foundation metrics, keyboard open/Escape/return, bar arrows, panel switching, narrow width/keyboard scrolling and reduced motion passed."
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
