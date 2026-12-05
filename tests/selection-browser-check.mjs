import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const url = process.env.THEME_TEST_URL ?? "http://127.0.0.1:4192/";
const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "themeui-display-"));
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
  await open("toggle", '[data-slot="toggle-group"]');
  await check('[data-slot="toggle-group"]', {
    padding: "3px",
    gap: "2px",
    borderWidth: "1px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  await check('[data-slot="toggle-group"] [data-slot="toggle"]', {
    height: "36px",
    width: "36px",
    fontSize: "14px",
    fontWeight: "500",
    lineHeight: "14px",
    borderRadius: "15px",
  });
  const toggles = '[data-slot="toggle-group"] [data-slot="toggle"]';
  await evaluate(`document.querySelectorAll('${toggles}')[1].click()`);
  assert.deepEqual(
    await evaluate(
      `Array.from(document.querySelectorAll('${toggles}'), item => item.getAttribute('aria-pressed'))`,
    ),
    ["true", "true", "false"],
  );
  await pause(400);
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelectorAll('${toggles}')[0], '::before').borderTopRightRadius`,
    ),
    "0px",
  );
  await evaluate(`document.querySelectorAll('${toggles}')[1].click()`);
  await pause(400);
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelectorAll('${toggles}')[0], '::before').borderTopRightRadius`,
    ),
    "15px",
  );
  await open("segmented-control", '[data-slot="segmented-control-indicator"]');
  await check('[data-slot="segmented-control"]', {
    padding: "3px",
    gap: "2px",
    borderWidth: "0px",
    borderRadius: "18px",
    boxShadow: "none",
  });
  await check('[data-slot="segmented-frame"]', {
    borderWidth: "1px",
    borderRadius: "18px",
  });
  await check('[data-slot="segmented-control-item"]', {
    fontSize: "14px",
    fontWeight: "500",
    minHeight: "36px",
    borderRadius: "14px",
  });
  await check('[data-slot="segmented-control-indicator"]', {
    borderWidth: "1px",
    borderRadius: "14px",
  });
  await evaluate(
    'document.querySelectorAll("[data-slot=segmented-control-item]")[1].click()',
  );
  await pause(500);
  assert.equal(
    await evaluate(
      'document.querySelectorAll("[data-slot=segmented-control-item]")[1].getAttribute("aria-checked")',
    ),
    "true",
  );
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await check('[data-slot="segmented-control-indicator"]', {
    transitionDuration: "0s",
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate(
    `document.querySelectorAll('[data-slot=segmented-frame]')[1].style.width='180px'`,
  );
  await pause(200);
  assert.equal(
    await evaluate(
      `document.querySelectorAll('[data-slot=segmented-control]')[1].hasAttribute('data-fade-end')`,
    ),
    true,
  );
  await evaluate(
    `document.querySelectorAll('[data-slot=segmented-control]')[1].querySelectorAll('[data-slot=segmented-control-item]')[4].click()`,
  );
  await pause(300);
  assert.deepEqual(
    await evaluate(
      `(() => {const track=document.querySelectorAll('[data-slot=segmented-control]')[1];const item=track.querySelector('[aria-checked=true]').getBoundingClientRect();const indicator=track.querySelector('[data-slot=segmented-control-indicator]').getBoundingClientRect();const box=track.getBoundingClientRect();return [track.hasAttribute('data-fade-start'),track.hasAttribute('data-fade-end'),item.left >= box.left,item.right <= box.right,Math.abs(item.left-indicator.left)<1,Math.abs(item.width-indicator.width)<1]})()`,
    ),
    [true, false, true, true, true, true],
  );
  assert.deepEqual(browserErrors, []);
  console.log(
    "Selection: Toggle Group reference metrics/multiple/joined fill, Segmented Control frame/type/selection/reduced motion/overflow/fades/indicator alignment passed.",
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
