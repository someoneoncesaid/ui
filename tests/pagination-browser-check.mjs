import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const url = process.env.THEME_TEST_URL;
if (!url) throw new Error("Set THEME_TEST_URL to the running Rspress site");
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
      url: new URL(`preview?demo=${name}`, url).href,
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
  await open("pagination", '[data-slot="pagination-mark"]');
  await waitFor(() => evaluate('!!document.querySelector("[data-mark-ready]")'), "Pagination measured");
  await check('[data-slot="pagination-link"]', {width:"36px",height:"36px",fontSize:"12px",fontWeight:"400",borderRadius:"18px"});
  await check('[data-slot="pagination-mark"]', {borderWidth:"1px",borderRadius:"18px",opacity:"1"});
  const aligned = () => evaluate(`(() => {const item=document.querySelector('[aria-current=page]').getBoundingClientRect();const mark=document.querySelector('[data-slot=pagination-mark]').getBoundingClientRect();return Math.abs(item.left-mark.left)<1 && Math.abs(item.top-mark.top)<1 && Math.abs(item.width-mark.width)<1})()`);
  assert.equal(await aligned(),true);
  await evaluate(`document.querySelectorAll('[data-slot=pagination-link]')[1].click()`);
  await pause(600);
  assert.equal(await aligned(),true);
  assert.equal(await evaluate('document.querySelector("[aria-current=page]").textContent'),"2");
  await evaluate('document.querySelector("[data-slot=pagination-next]").focus()');
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,text:"\r"});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await pause(600);
  assert.equal(await evaluate('document.querySelector("[aria-current=page]").textContent'),"3");
  assert.equal(await aligned(),true);
  await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  await check('[data-slot="pagination-mark"]',{transitionDuration:"0s"});
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await pause(150);
  assert.equal(await aligned(),true);
  assert.deepEqual(browserErrors,[]);
  console.log("Pagination: reference metrics, shared mark alignment, click/Enter navigation, reduced motion and narrow layout passed.");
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
