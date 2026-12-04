import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4173/"
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const profile = path.resolve(".taste-skill/chrome-browser-check")
const shots = path.resolve("shots")

fs.rmSync(profile, { recursive: true, force: true })
fs.mkdirSync(profile, { recursive: true })
fs.mkdirSync(shots, { recursive: true })

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" },
)

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(check, label, timeout = 12_000) {
  const started = Date.now()
  let lastError

  while (Date.now() - started < timeout) {
    try {
      const value = await check()
      if (value) return value
    } catch (error) {
      lastError = error
    }
    await pause(80)
  }

  throw new Error(`Timed out waiting for ${label}${lastError ? `: ${lastError.message}` : ""}`)
}

async function readDevToolsPort() {
  const file = path.join(profile, "DevToolsActivePort")
  return waitFor(() => {
    if (!fs.existsSync(file)) return null
    const [port, browserPath] = fs.readFileSync(file, "utf8").trim().split("\n")
    return port && browserPath ? { port, browserPath } : null
  }, "Chrome DevTools endpoint")
}

let socket
let sessionId
let nextId = 0
const pending = new Map()
const browserErrors = []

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
      }),
    )
  })
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? "Evaluation failed")
  }
  return result.result.value
}

async function click(selector) {
  const clicked = await evaluate(`
    (() => {
      const element = document.querySelector(${JSON.stringify(selector)})
      if (!element) return false
      element.click()
      return true
    })()
  `)
  assert.equal(clicked, true, `Missing click target: ${selector}`)
  await pause(120)
}

async function setViewport(width, height) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send("Page.navigate", { url })
  await waitFor(
    () => evaluate("document.readyState === 'complete' && !!document.querySelector('.theme-showcase')"),
    `theme showcase at ${width}px`,
  )
  await evaluate("document.fonts?.ready ?? true")
  await pause(180)
}

async function capture(name) {
  const clip = await evaluate(`
    (() => {
      const element = document.querySelector('.theme-showcase')
      const rect = element.getBoundingClientRect()
      return {
        x: rect.left + scrollX,
        y: rect.top + scrollY,
        width: rect.width,
        height: rect.height,
        scale: 1,
      }
    })()
  `)
  const result = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip,
  })
  fs.writeFileSync(path.join(shots, name), Buffer.from(result.data, "base64"))
}

async function pressKey(key, code, windowsVirtualKeyCode) {
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key,
    code,
    windowsVirtualKeyCode,
  })
  await send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key,
    code,
    windowsVirtualKeyCode,
  })
  await pause(100)
}

async function checkViewport(width, height) {
  const result = await evaluate(`
    (() => {
      const showcase = document.querySelector('.theme-showcase')
      const unnamedButtonDetails = [...showcase.querySelectorAll('button')].filter((button) => {
        const rect = button.getBoundingClientRect()
        if (!rect.width || !rect.height) return false
        return !(
          button.getAttribute('aria-label') ||
          button.getAttribute('aria-labelledby') ||
          button.closest('label')?.textContent.trim() ||
          button.textContent.trim()
        )
      }).map((button) => button.outerHTML)

      const overflowElements = [...document.querySelectorAll('body *')]
        .map((element) => {
          const rect = element.getBoundingClientRect()
          return {
            element,
            rect,
            visible: rect.width > 0 && rect.height > 0,
          }
        })
        .filter(({ rect, visible }) => visible && (rect.right > innerWidth + 1 || rect.left < -1))
        .slice(0, 12)
        .map(({ element, rect }) => ({
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className : '',
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
        }))

      return {
        viewport: innerWidth,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        toneCards: showcase.querySelectorAll('.tone-card').length,
        heading: showcase.querySelector('h1').textContent.trim(),
        livePreviewWidth: showcase.querySelector('.live-preview').getBoundingClientRect().width,
        unnamedButtons: unnamedButtonDetails.length,
        unnamedButtonDetails,
        overflowElements,
      }
    })()
  `)

  assert.ok(
    result.scrollWidth <= result.clientWidth + 1,
    `Horizontal overflow at ${width}px: ${JSON.stringify(result)}`,
  )
  assert.equal(result.toneCards, 8)
  assert.match(result.heading, /Graphite/)
  assert.ok(result.livePreviewWidth > 240)
  assert.equal(
    result.unnamedButtons,
    0,
    `Unnamed buttons at ${width}px: ${result.unnamedButtonDetails.join(", ")}`,
  )
  return { width, ...result }
}

try {
  const { port, browserPath } = await readDevToolsPort()
  socket = new WebSocket(`ws://127.0.0.1:${port}${browserPath}`)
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
      return
    }

    if (message.method === "Runtime.exceptionThrown") {
      browserErrors.push(
        message.params.exceptionDetails.exception?.description ??
          message.params.exceptionDetails.text,
      )
    }
    if (message.method === "Log.entryAdded" && message.params.entry.level === "error") {
      const entry = message.params.entry
      if (!entry.url?.includes("favicon")) browserErrors.push(entry.text)
    }
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      browserErrors.push(
        message.params.args.map((argument) => argument.value ?? argument.description).join(" "),
      )
    }

  })

  const { targetId } = await send("Target.createTarget", { url: "about:blank" }, null)
  const attached = await send("Target.attachToTarget", { targetId, flatten: true }, null)
  sessionId = attached.sessionId

  await send("Page.enable")
  await send("Runtime.enable")
  await send("Log.enable")

  const viewportResults = []
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await setViewport(width, height)
    viewportResults.push(await checkViewport(width, height))
    if (width === 1440) await capture("theme-1440.png")
    if (width === 390) await capture("theme-390.png")
  }

  await setViewport(1440, 900)

  await evaluate("document.querySelector('.tone-choice[data-tone=white]').focus()")
  await pressKey("Tab", "Tab", 9)
  await waitFor(
    () => evaluate("document.activeElement?.dataset.tone === 'paper'"),
    "keyboard tone focus",
  )
  const focusStyle = await evaluate(`
    (() => {
      const style = getComputedStyle(document.activeElement)
      return {
        visible: document.activeElement.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
      }
    })()
  `)
  assert.equal(focusStyle.visible, true)
  assert.equal(focusStyle.outlineStyle, "solid")
  assert.equal(focusStyle.outlineWidth, "2px")

  await click('.tone-choice[data-tone="ink"]')
  await waitFor(
    () =>
      evaluate(
        "document.querySelector('.live-preview').dataset.tone === 'ink' && document.querySelector('.live-preview').dataset.appearance === 'dark'",
      ),
    "Ink tone",
  )
  await waitFor(
    () =>
      evaluate(
        "getComputedStyle(document.querySelector('.live-preview')).backgroundColor === 'rgb(11, 17, 32)'",
      ),
    "Ink background transition",
  )
  const inkBackground = await evaluate(
    "getComputedStyle(document.querySelector('.live-preview')).backgroundColor",
  )
  assert.equal(inkBackground, "rgb(11, 17, 32)")
  await capture("theme-ink-1440.png")

  await click('.appearance-toggle')
  await waitFor(
    () =>
      evaluate(
        "document.querySelector('.live-preview').dataset.tone === 'white' && document.querySelector('.live-preview').dataset.appearance === 'light'",
      ),
    "light appearance reset",
  )

  await click('.preview-form [data-slot="select-trigger"]')
  await waitFor(
    () =>
      evaluate(
        "!!document.querySelector('[data-slot=select-content]') && document.querySelector('[data-slot=select-content]').checkVisibility()",
      ),
    "Select popup",
  )
  await evaluate(`
    (() => {
      const item = [...document.querySelectorAll('[data-slot=select-item]')]
        .find((element) => element.textContent.includes('预览环境'))
      item?.click()
      return !!item
    })()
  `)
  await waitFor(
    () =>
      evaluate(
        "document.querySelector('.preview-form [data-slot=select-trigger]').textContent.includes('预览环境')",
      ),
    "Select value",
  )

  await click('.preview-actions [data-sink-button]')
  await waitFor(
    () =>
      evaluate(
        "document.querySelector('.preview-actions [data-sink-button]').textContent.includes('已保存')",
      ),
    "saved state",
  )
  await click('.preview-actions [data-sink-button]:last-of-type')
  await waitFor(
    () =>
      evaluate(
        "document.querySelector('.preview-form input').value === 'Atlas Workspace'",
      ),
    "reset state",
  )

  await click('.preview-side [data-slot="tabs-tab"]:last-of-type')
  await waitFor(
    () =>
      evaluate(
        "!![...document.querySelectorAll('.preview-side [data-slot=tabs-panel]')].find((panel) => panel.textContent.includes('双重验证') && panel.checkVisibility())",
      ),
    "Security tab",
  )

  await click('.preview-side [data-slot="tabs-tab"]:first-of-type')
  const switchBefore = await evaluate(
    "document.querySelector('.preview-side [data-slot=switch]').hasAttribute('data-checked')",
  )
  await evaluate("document.querySelector('.preview-side [data-slot=switch]').focus()")
  await pressKey(" ", "Space", 32)
  await waitFor(
    () =>
      evaluate(
        `document.querySelector('.preview-side [data-slot=switch]').hasAttribute('data-checked') === ${!switchBefore}`,
      ),
    "Switch state",
  )

  await evaluate(`
    (() => {
      const trigger = [...document.querySelectorAll('.preview-side button')]
        .find((button) => button.textContent.includes('查看实现'))
      trigger?.click()
      return !!trigger
    })()
  `)
  await waitFor(
    () =>
      evaluate(
        "!!document.querySelector('[data-slot=dialog-content]') && document.querySelector('[data-slot=dialog-content]').checkVisibility()",
      ),
    "Dialog",
  )
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  })
  await send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  })
  await waitFor(
    () =>
      evaluate(
        "!document.querySelector('[data-slot=dialog-content]') || !document.querySelector('[data-slot=dialog-content]').checkVisibility()",
      ),
    "Dialog close",
  )

  assert.deepEqual(browserErrors, [], `Browser errors:\n${browserErrors.join("\n")}`)

  console.log(
    JSON.stringify(
      {
        ok: true,
        viewports: viewportResults,
        interactions: [
          "keyboard focus ring",
          "tone switching",
          "appearance switching",
          "select",
          "save and reset",
          "tabs",
          "switch Space",
          "dialog Escape",
        ],
        screenshots: [
          "shots/theme-1440.png",
          "shots/theme-390.png",
          "shots/theme-ink-1440.png",
        ],
      },
      null,
      2,
    ),
  )
} finally {
  try {
    await send("Browser.close", {}, null)
  } catch {
    chrome.kill("SIGTERM")
  }
  socket?.close()
  await pause(150)
  fs.rmSync(profile, { recursive: true, force: true })
}
