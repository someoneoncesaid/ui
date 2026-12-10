import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/";
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-inputs-"));
fs.mkdirSync("shots", { recursive: true });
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
  { stdio: "ignore" },
);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let socket;
let sessionId;
let nextId = 0;
const pending = new Map();
const browserErrors = [];

async function waitFor(check, label, timeout = 15000) {
  const started = Date.now();
  let last;
  while (Date.now() - started < timeout) {
    try {
      const value = await check();
      if (value) return value;
    } catch (error) {
      last = error;
    }
    await pause(80);
  }
  throw new Error(
    `Timed out waiting for ${label}${last ? `: ${last.message}` : ""}`,
  );
}

function send(method, params = {}, targetSession = sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(
      JSON.stringify({
        id,
        method,
        params,
        ...(targetSession ? { sessionId: targetSession } : {}),
      }),
    );
  });
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails)
    throw new Error(
      result.exceptionDetails.exception?.description ?? "Evaluation failed",
    );
  return result.result.value;
}

try {
  const endpoint = await waitFor(() => {
    const file = path.join(profile, "DevToolsActivePort");
    if (!fs.existsSync(file)) return null;
    const [port, browserPath] = fs
      .readFileSync(file, "utf8")
      .trim()
      .split("\n");
    return { port, browserPath };
  }, "Chrome");
  socket = new WebSocket(
    `ws://127.0.0.1:${endpoint.port}${endpoint.browserPath}`,
  );
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const request = pending.get(message.id);
      if (!request) return;
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
    if (message.method === "Runtime.exceptionThrown")
      browserErrors.push(
        message.params.exceptionDetails.exception?.description ??
          message.params.exceptionDetails.text,
      );
    if (
      message.method === "Runtime.consoleAPICalled" &&
      message.params.type === "error"
    )
      browserErrors.push(
        message.params.args
          .map((argument) => argument.value ?? argument.description)
          .join(" "),
      );
  });
  const { targetId } = await send(
    "Target.createTarget",
    { url: "about:blank" },
    null,
  );
  sessionId = (
    await send("Target.attachToTarget", { targetId, flatten: true }, null)
  ).sessionId;
  await send("Target.activateTarget", { targetId }, null);
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  async function open(name, selector) {
    await send("Page.navigate", {
      url: new URL(`components/${name}`, url).href,
    });
    await waitFor(
      () => evaluate(`!!document.querySelector(${JSON.stringify(selector)})`),
      name,
    );
  }
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  async function check(selector, expected) {
    const actual = await evaluate(
      `(() => { const css = getComputedStyle(document.querySelector(${JSON.stringify(selector)})); return Object.fromEntries(${JSON.stringify(Object.keys(expected))}.map(key => [key, css[key]])); })()`,
    );
    assert.deepEqual(actual, expected, selector);
  }
  await open("textarea", '[data-slot="textarea"]');
  await check('[data-slot="textarea"]', {
    minHeight: "110px",
    maxHeight: "none",
    fontSize: "14px",
    fontWeight: "400",
    lineHeight: "19.6px",
    paddingTop: "12px",
    paddingLeft: "12px",
    borderWidth: "1px",
    borderRadius: "18px",
  });
  await evaluate('document.querySelector("[data-slot=textarea]").focus()');
  await pause(250);
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=textarea]")).outlineOffset',
    ),
    "2px",
  );
  await evaluate(
    'document.querySelector("[data-slot=textarea]").disabled = true',
  );
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[data-slot=textarea]")).opacity',
    ),
    "0.6",
  );
  await open("password-input", '[data-slot="password-input"]');
  await check('[data-slot="password-input"]', {
    fontSize: "14px",
    lineHeight: "19.6px",
    height: "44px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  await click('[data-slot="password-input-toggle"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=password-input-control]").type',
    ),
    "text",
  );
  await click('[data-slot="password-input-toggle"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=password-input-control]").type',
    ),
    "password",
  );
  await open("number-input", '[data-slot="number-input-group"]');
  await check('[data-slot="number-input-group"]', {
    fontSize: "14px",
    lineHeight: "19.6px",
    height: "44px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  await click('[data-slot="number-input-increment"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=number-input-control]").value',
    ),
    "2",
  );
  await click('[data-slot="number-input-decrement"]');
  await click('[data-slot="number-input-decrement"]');
  assert.equal(
    await evaluate(
      'document.querySelector("[data-slot=number-input-control]").value',
    ),
    "1",
  );
  await open("search", '[data-slot="input-group"][data-search]');
  await check('[data-slot="input-group"][data-search]', {
    fontSize: "14px",
    lineHeight: "19.6px",
    height: "44px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  assert.equal(
    await evaluate(
      'document.querySelector("[data-search] input").type',
    ),
    "search",
  );
  const tokenColor = (token) =>
    evaluate(
      `(() => { const probe = document.createElement("span"); probe.style.color = "var(${token})"; document.querySelector("[data-search]").append(probe); const color = getComputedStyle(probe).color; probe.remove(); return color; })()`,
    );
  const iconColor = () =>
    evaluate(
      'getComputedStyle(document.querySelector("[data-search] [data-slot=search-icon]")).color',
    );
  assert.equal(await iconColor(), await tokenColor("--muted"));
  await evaluate('document.querySelector("[data-search] input").focus()');
  await pause(250);
  assert.equal(await iconColor(), await tokenColor("--ink"));
  const typeSearch = (value) =>
    evaluate(
      `(() => { const input = document.querySelector("[data-search] input"); input.focus(); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; setter.call(input, ${JSON.stringify(value)}); input.dispatchEvent(new Event("input", { bubbles: true })); })()`,
    );
  const searchMetrics = () =>
    evaluate(
      `(() => { const group = document.querySelector("[data-search]"); const slot = group.querySelector('[data-slot="search-clear-slot"]'); const clear = group.querySelector('[data-slot="input-clear"]'); return { inputWidth: group.querySelector("input").offsetWidth, slotWidth: slot.offsetWidth, clearPresent: !!clear, clearOpacity: clear ? getComputedStyle(clear).opacity : null }; })()`,
    );
  const empty = await searchMetrics();
  assert.equal(empty.slotWidth, 24);
  assert.equal(empty.clearPresent, false);
  await typeSearch("design tokens");
  await pause(400);
  const filled = await searchMetrics();
  assert.equal(filled.slotWidth, 24);
  assert.equal(filled.clearPresent, true);
  assert.equal(filled.clearOpacity, "1");
  assert.equal(
    filled.inputWidth,
    empty.inputWidth,
    "clear button slot is reserved, so typing must not resize the input",
  );
  await evaluate('document.querySelector("[data-search] [data-slot=input-clear]").click()');
  await pause(250);
  assert.equal(
    await evaluate('document.querySelector("[data-search] input").value'),
    "",
  );
  assert.equal(
    await evaluate("document.activeElement === document.querySelector('[data-search] input')"),
    true,
    "clearing returns focus to the field",
  );
  const cleared = await searchMetrics();
  assert.equal(cleared.clearPresent, false);
  assert.equal(cleared.inputWidth, empty.inputWidth);
  await typeSearch("again");
  await pause(400);
  await evaluate(
    'document.querySelector("[data-search] input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))',
  );
  await pause(250);
  assert.equal(
    await evaluate('document.querySelector("[data-search] input").value'),
    "",
    "Escape clears a filled search field",
  );
  /* The error demo fails its pattern, so native validation can reveal
     the message the same way it does for Input. */
  await evaluate(
    'document.querySelectorAll("[data-search]")[1].querySelector("input").checkValidity()',
  );
  await pause(400);
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-search]")[1].querySelector("input").getAttribute("aria-invalid")',
    ),
    "true",
  );
  const errorBorder = await evaluate(
    'getComputedStyle(document.querySelectorAll("[data-search]")[1]).borderTopColor',
  );
  assert.equal(errorBorder, await tokenColor("--danger"));
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-search]")[1].closest("[data-slot=field]").textContent.includes("at least 4 characters")',
    ),
    true,
  );
  assert.deepEqual(browserErrors, []);
  console.log(
    "Text fields: textarea reference metrics/focus/disabled, password visibility, number input metrics/increment/minimum, search clear/focus/Escape/error passed.",
  );
} finally {
  const stopped = new Promise((resolve) => {
    if (chrome.exitCode !== null || chrome.signalCode !== null) resolve();
    else chrome.once("exit", resolve);
  });
  try {
    await send("Browser.close", {}, null);
  } catch {
    chrome.kill("SIGTERM");
  }
  socket?.close();
  await Promise.race([stopped, pause(3000)]);
  if (chrome.exitCode === null && chrome.signalCode === null)
    chrome.kill("SIGTERM");
  await stopped;
  fs.rmSync(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  });
}
