// Take a picture of every slide, make the PDF, and warn about anything past the edge.
// node scripts/check.mjs deck.html [folder] [--dark]
// Needs Node 22 or newer and Chrome. Set CHROME to its path if it is not found.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const [deck, out = "check"] = args.filter((a) => !a.startsWith("--"));
if (!deck || !existsSync(deck)) {
  console.error("Use: node scripts/check.mjs deck.html [folder] [--dark]");
  process.exit(2);
}
const chrome = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((path) => path && existsSync(path));
if (!chrome || typeof WebSocket === "undefined") {
  console.error("This needs Chrome and Node 22 or newer. Otherwise, open the deck and check each slide by hand.");
  process.exit(2);
}

mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), "slides-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let problems = 0;

try {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !(existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n")); i++) await wait(100);
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((open, fail) => ((socket.onopen = open), (socket.onerror = fail)));

  let id = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === "Runtime.exceptionThrown") {
      problems++;
      console.log("Script error:", m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    }
    if (!waiting.has(m.id)) return;
    const [done, fail] = waiting.get(m.id);
    waiting.delete(m.id);
    m.error ? fail(new Error(m.error.message)) : done(m.result);
  };
  const send = (method, params = {}) => new Promise((done, fail) => {
    waiting.set(++id, [done, fail]);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  const until = async (expression) => {
    for (let i = 0; i < 100; i++, await wait(50)) if (await run(expression)) return;
    throw new Error(`Gave up waiting for: ${expression}`);
  };
  const size = (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  const picture = async (file, format = "png") => writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format })).data, "base64"));

  await send("Runtime.enable");
  await send("Page.enable");
  await size(1600, 900);
  // Reduced motion shows each slide finished, so there is nothing to wait for.
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.navigate", { url: pathToFileURL(resolve(deck)).href + (args.includes("--dark") ? "?theme=dark" : "") });
  await until("!!document.querySelector('.slide.on') && document.readyState === 'complete'");
  await run("document.head.insertAdjacentHTML('beforeend', '<style>*, html .slide [data-step] { transition: none !important }</style>')");

  const count = await run("document.querySelectorAll('.slide').length");
  const files = [];
  for (let n = 1; n <= count; n++) {
    await run(`void (location.hash = "#${n}")`);
    await until(`document.getElementById("count").textContent.startsWith("${n} of")`);
    const over = await run(`(() => {
      const slide = document.querySelector(".slide.on"), edge = slide.getBoundingClientRect();
      slide.querySelectorAll("[data-step]").forEach((e) => e.classList.add("shown"));
      return [...slide.querySelectorAll("*")].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width && (r.right > edge.right - 40 || r.bottom > edge.bottom - 70 || r.left < edge.left + 40);
      }).slice(0, 3).map((e) => e.tagName.toLowerCase() + ' "' + e.textContent.trim().slice(0, 40) + '"');
    })()`);
    for (const what of over) {
      problems++;
      console.log(`Slide ${n} runs past the edge: ${what}`);
    }
    await wait(80);
    files.push(`slide-${String(n).padStart(2, "0")}.png`);
    await picture(join(out, files.at(-1)));
  }
  const pdf = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true });
  writeFileSync(join(out, basename(deck).replace(/\.html?$/, "") + ".pdf"), Buffer.from(pdf.data, "base64"));

  const sheet = join(out, "all.html");
  writeFileSync(sheet, `<title>All</title><body style="margin:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#8a8a86">${files.map((f) => `<img style="width:100%" src="${f}">`).join("")}`);
  await size(1640, Math.ceil(count / 2) * 466 + 10);
  await send("Page.navigate", { url: pathToFileURL(resolve(sheet)).href });
  await until("document.title === 'All' && document.readyState === 'complete'");
  await wait(200);
  await picture(join(out, "all.jpg"), "jpeg");
  console.log(`${count} slides, ${problems} problems. Look at ${join(out, "all.jpg")}`);
} finally {
  const closed = new Promise((done) => browser.once("exit", done));
  browser.kill();
  await Promise.race([closed, wait(3000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(problems ? 1 : 0);
