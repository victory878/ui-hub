// 液态玻璃 Phase D 压测：低端机模拟（CDP）+ 200 项玻璃长列表 + 同屏多玻璃面 + webglcontextlost。
// 自建临时 bench 源文件（apps/docs/bench-perf.html、src/bench-perf.tsx、vite.bench-perf.config.mjs），
// vite build 到 apps/docs/dist-bench-perf 后起无头 Chrome（CDP）测完即删（--keep 可保留现场）。
// 用法：node scripts/perf-glass.mjs [--keep]
// 口径：CDP 模拟，不是真机。低端机 = deviceMemory 4 / hardwareConcurrency 2 / DPR 3 / CPU 4× 节流。
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const docs = resolve(root, "apps/docs");
const keep = process.argv.includes("--keep");
const OUT = "dist-bench-perf";
const outDir = resolve(docs, OUT);
const files = {
  html: resolve(docs, "bench-perf.html"),
  tsx: resolve(docs, "src/bench-perf.tsx"),
  cfg: resolve(docs, "vite.bench-perf.config.mjs"),
};

const HTML = `<!doctype html>
<html lang="zh-CN" data-uh-theme="lumen">
  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>glass bench</title></head>
  <body><div id="root"></div><script type="module" src="/src/bench-perf.tsx"></script></body>
</html>
`;

const CFG = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: ${JSON.stringify(OUT)},
    emptyOutDir: true,
    rollupOptions: { input: resolve(import.meta.dirname, "bench-perf.html") },
  },
});
`;

const TSX = `import React from "react";
import { getGlassRenderer, isGlassContextLost } from "@ui-hub/core";
import { createRoot } from "react-dom/client";
import "@ui-hub/core/glass.css";
import {
  Button, Card, Checkbox, Input, Slider, Switch, Tabs, TabsContent, TabsList, TabsTrigger, ToastProvider,
} from "@ui-hub/ui";

// 捕获全部 WebGL2 context（探测用 + 渲染器共享 context），供探针触发 WEBGL_lose_context
const origGetContext = HTMLCanvasElement.prototype.getContext;
window.__glassGls = [];
HTMLCanvasElement.prototype.getContext = function (type, ...args) {
  const ctx = origGetContext.call(this, type, ...args);
  if (type === "webgl2" && ctx && !window.__glassGls.includes(ctx)) window.__glassGls.push(ctx);
  return ctx;
};

const params = new URLSearchParams(location.search);
const scenario = params.get("s") || "long";
document.documentElement.setAttribute("data-uh-theme", params.get("t") || "lumen");

function LongList() {
  return (
    <div id="scroller" style={{ height: "100vh", overflow: "auto", padding: 16, background: "var(--uh-bg-canvas)" }}>
      {Array.from({ length: 200 }, (_, i) => (
        <Card key={i} material="glass" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <strong>学员 #{i + 1}</strong>
            <span style={{ color: "var(--uh-fg-muted)" }}>七年级 {(i % 8) + 1} 班 · {i % 3 === 0 ? "在读" : "已完成"}</span>
            <Button material="glass" size="sm" tone="brand">查看</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Multi() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, padding: 16, height: "100vh", background: "var(--uh-bg-canvas)" }}>
      {Array.from({ length: 6 }, (_, i) => (
        <Card key={i} material="glass">
          <strong>玻璃卡片 {i + 1}</strong>
          <p style={{ color: "var(--uh-fg-muted)", margin: "8px 0" }}>同屏多玻璃面测试。</p>
          <Button material="glass" tone="brand">按钮 {i + 1}</Button>
        </Card>
      ))}
      <Card material="glass">
        <Input material="glass" defaultValue="玻璃输入" aria-label="玻璃输入" />
        <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center" }}>
          <Switch material="glass" defaultChecked label="开关" />
          <Checkbox material="glass" defaultChecked label="复选" />
        </div>
      </Card>
      <Card material="glass">
        <Tabs material="glass" defaultValue="a">
          <TabsList material="glass" aria-label="玻璃标签">
            <TabsTrigger value="a">一</TabsTrigger>
            <TabsTrigger value="b">二</TabsTrigger>
          </TabsList>
          <TabsContent value="a">内容 A</TabsContent>
        </Tabs>
        <Slider material="glass" defaultValue={40} aria-label="玻璃滑块" />
      </Card>
    </div>
  );
}

window.__core = { getGlassRenderer, isGlassContextLost };
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ToastProvider>
      {scenario === "multi" ? <Multi /> : <LongList />}
    </ToastProvider>
  </React.StrictMode>
);
setTimeout(() => { window.__benchReady = true; }, 600);
`;

const chrome =
  process.env.CHROME ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => existsSync(p));
if (!chrome) throw new Error("找不到 Chrome，设 CHROME 环境变量");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const round = (v, d = 2) => (typeof v === "number" && Number.isFinite(v) ? +v.toFixed(d) : v);

let server = null;
let proc = null;
let profile = null;
let ws = null;
let failures = 0;

try {
  writeFileSync(files.html, HTML);
  writeFileSync(files.tsx, TSX);
  writeFileSync(files.cfg, CFG);

  const built = spawnSync("pnpm exec vite build --config vite.bench-perf.config.mjs", {
    cwd: docs,
    shell: true,
    encoding: "utf8",
  });
  if (built.status !== 0) {
    throw new Error("bench build failed:\n" + (built.error?.message || "") + "\n" + (built.stdout || "") + (built.stderr || ""));
  }

  server = createServer((req, res) => {
    let path = normalize(join(outDir, decodeURIComponent((req.url || "/").split("?")[0])));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
    if (!path.startsWith(outDir) || !existsSync(path)) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(readFileSync(path));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/bench-perf.html`;

  const port = 9300 + Math.floor(Math.random() * 600);
  profile = mkdtempSync(join(tmpdir(), "uihub-perf-"));
  proc = spawn(
    chrome,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-extensions",
      "--no-first-run",
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--ignore-gpu-blocklist",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let wsUrl = null;
  for (let i = 0; i < 120 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) wsUrl = page.webSocketDebuggerUrl;
    } catch {}
    if (!wsUrl) await sleep(200);
  }
  if (!wsUrl) throw new Error("Chrome CDP 没起来");

  ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", () => rej(new Error("CDP ws connect failed")), { once: true });
  });

  let seq = 0;
  const pending = new Map();
  const exceptions = [];
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve: res, reject: rej } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") {
      const d = msg.params.exceptionDetails;
      exceptions.push(`${d.text} ${d.exception?.description ?? ""}`.slice(0, 200));
    }
  });
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++seq;
      pending.set(id, { resolve: res, reject: rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "evaluate threw");
    return r.result.value;
  };
  const goto = async (query) => {
    const loaded = new Promise((resolveLoad) => {
      const h = (ev) => {
        const m = JSON.parse(String(ev.data));
        if (m.method === "Page.loadEventFired") {
          ws.removeEventListener("message", h);
          resolveLoad();
        }
      };
      ws.addEventListener("message", h);
      setTimeout(() => {
        ws.removeEventListener("message", h);
        resolveLoad();
      }, 20000);
    });
    await send("Page.navigate", { url: `${base}?${query}` });
    await loaded;
    for (let i = 0; i < 60; i++) {
      if (await evalJs("window.__benchReady === true")) break;
      await sleep(100);
    }
    await sleep(900);
  };

  const STATS = `(() => {
    const glass = [...document.querySelectorAll(".uh-glass")];
    const modes = {};
    const materials = {};
    for (const el of glass) {
      const m = el.getAttribute("data-glass-mode") || "none";
      modes[m] = (modes[m] || 0) + 1;
      const mat = el.getAttribute("data-material") || "none";
      materials[mat] = (materials[mat] || 0) + 1;
    }
    const canvases = document.querySelectorAll("canvas.uh-glass__canvas").length;
    const visible = glass.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    }).length;
    return {
      glassTotal: glass.length,
      glassInViewport: visible,
      canvases,
      modes,
      materials,
      dpr: devicePixelRatio,
      innerWidth,
      innerHeight,
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: navigator.deviceMemory ?? null,
      webgl2: !!document.createElement("canvas").getContext("webgl2"),
    };
  })()`;

  const RUN = (ms) => `new Promise((resolve) => {
    const scroller = document.getElementById("scroller");
    const deltas = [];
    let last = performance.now();
    const start = last;
    function tick(now) {
      deltas.push(now - last);
      last = now;
      if (scroller) scroller.scrollTop += 48;
      if (now - start < ${ms}) requestAnimationFrame(tick);
      else {
        deltas.shift();
        const sorted = [...deltas].sort((a, b) => a - b);
        const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
        resolve({
          frames: deltas.length,
          durationMs: Math.round(now - start),
          fps: +((deltas.length) / ((now - start) / 1000)).toFixed(1),
          p50: +q(0.5).toFixed(1),
          p95: +q(0.95).toFixed(1),
          max: +sorted[sorted.length - 1].toFixed(1),
        });
      }
    }
    requestAnimationFrame(tick);
  })`;

  await send("Page.enable");
  await send("Runtime.enable");

  const enableLowEnd = async () => {
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 3, mobile: false });
    await send("Emulation.setCPUThrottlingRate", { rate: 4 });
  };
  const enableBaseline = async () => {
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setCPUThrottlingRate", { rate: 1 });
  };

  const report = { generatedAt: new Date().toISOString(), mode: "CDP emulation", profiles: {} };
  const runProfile = async (name) => {
    const entry = {};
    for (const s of ["long", "multi"]) {
      await goto(`s=${s}&p=${name}`);
      const stats = await evalJs(STATS);
      const frames = await evalJs(RUN(s === "long" ? 4000 : 2500));
      entry[s] = { stats, frames };
    }
    report.profiles[name] = entry;
  };

  // ① 基线：DPR 1、无 CPU 节流、真实 navigator
  await enableBaseline();
  await runProfile("baseline");

  // ② 低端机模拟：DPR 3、CPU 4×、deviceMemory 4、hardwareConcurrency 2
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => 4, configurable: true });
Object.defineProperty(Navigator.prototype, "hardwareConcurrency", { get: () => 2, configurable: true });`,
  });
  await enableLowEnd();
  await runProfile("lowend");

  // ③ webglcontextlost（基线，multi）：触发共享 context 丢失 → 全部降级 css；restore 后恢复 webgl
  // 说明：Page.addScriptToEvaluateOnNewDocument 的覆盖对 target 内后续导航持续生效，故重新起一个干净 target 做该场景。
  const cleanTarget = await send("Target.createTarget", { url: "about:blank" });
  await sleep(400);
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageInfo = targets.find((t) => t.id === cleanTarget.targetId);
  if (!pageInfo?.webSocketDebuggerUrl) throw new Error("clean target ws url missing");
  const cleanWs = new WebSocket(pageInfo.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    cleanWs.addEventListener("open", res, { once: true });
    cleanWs.addEventListener("error", () => rej(new Error("clean target ws failed")), { once: true });
  });
  let cseq = 0;
  const cpend = new Map();
  cleanWs.addEventListener("message", (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && cpend.has(msg.id)) {
      const { res, rej } = cpend.get(msg.id);
      cpend.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
    }
  });
  const csend = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++cseq;
      cpend.set(id, { res, rej });
      cleanWs.send(JSON.stringify({ id, method, params }));
    });
  const ceval = async (expression) => {
    const r = await csend("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "evaluate threw");
    return r.result.value;
  };
  await csend("Page.enable");
  await csend("Runtime.enable");
  await csend("Page.navigate", { url: `${base}?s=multi&p=ctxlost` });
  await sleep(2200);
  const before = await ceval(STATS);
  const ctxCount = await ceval("(window.__glassGls || []).filter((c) => !c.isContextLost()).length");
  let lost = null;
  if (ctxCount > 0) {
    await ceval("(window.__glassGls || []).forEach((c) => c.getExtension('WEBGL_lose_context')?.loseContext())");
    await sleep(800);
    lost = { afterLoss: await ceval(STATS) };
    await ceval("(window.__glassGls || []).forEach((c) => c.getExtension('WEBGL_lose_context')?.restoreContext())");
    await sleep(3000);
    lost.afterRestore = await ceval(STATS);
    lost.coreAfterRestore = await ceval("({ flag: window.__core?.isGlassContextLost?.(), rendererLost: window.__core?.getGlassRenderer?.()?.contextLost ?? null, gls: (window.__glassGls || []).map((c) => c.isContextLost()).filter((v) => !v).length + '/' + (window.__glassGls || []).length })");
  }
  report.contextLost = { before, ctxCount, ...lost };
  cleanWs.close();

  if (exceptions.length) {
    failures = exceptions.length;
    report.exceptions = exceptions.slice(0, 10);
  }

  console.log(JSON.stringify(report, null, 2));
} catch (e) {
  failures = 1;
  console.error("perf-glass failed:", e?.stack || e);
} finally {
  try { ws?.close(); } catch {}
  try { proc?.kill(); } catch {}
  try { server?.close(); } catch {}
  try { profile && rmSync(profile, { recursive: true, force: true }); } catch {}
  if (!keep) {
    for (const p of [files.html, files.tsx, files.cfg]) {
      try { rmSync(p, { force: true }); } catch {}
    }
    try { rmSync(outDir, { recursive: true, force: true }); } catch {}
  }
}
process.exit(failures ? 1 : 0);
