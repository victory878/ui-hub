// 液态玻璃压测：Phase D（headless + CDP 模拟）+ Phase E（--gpu：非 headless + 本机真实 GPU）。
// 自建临时 bench 源文件（apps/docs/bench-perf.html、src/bench-perf.tsx、vite.bench-perf.config.mjs），
// vite build 到 apps/docs/dist-bench-perf 后起 Chrome（CDP 驱动）测完即删（--keep 可保留现场）。
//
// 用法：
//   node scripts/perf-glass.mjs             # Phase D：headless + SwiftShader + CDP 模拟低端机
//   node scripts/perf-glass.mjs --gpu       # Phase E：非 headless + 真实 GPU（不加 --disable-gpu / --headless）
//                                           #          gpu-webgl（默认决策）· gpu-css（prefers-reduced-motion 强制 CSS 降级）· restore 复验
//   --out <file> 写 JSON 报告；--keep 保留 bench 源文件与构建产物
//   --chrome-flag <flag>（可重复）  给 --gpu 实例追加 Chrome flag（默认不变；Phase H 例：--force_high_performance_gpu）
//   --tiers mem1,mem2,mem4   Phase F：逐档跑弱端模拟（CDP 模拟 deviceMemory / hardwareConcurrency / DPR / CPU 节流），
//                            可配 --gpu 做真 GPU 对照；给了 --tiers 就不再跑默认 baseline/lowend/gpu 档
//   --only <names>          只跑指定档（逗号分隔；baseline / lowend / contextLost / gpu-css / gpu-webgl / gpu-restore），
//                            调参迭代用；正式报告请跑全量
//   --rounds <n>            Phase I：每档每场景顺序跑 n 轮（默认 1），每场景出 median/min/max/std（rounds + summaries），
//                            frames/stats 取 p95 最接近中位的那轮做代表
//   --budget <n>            Phase I：bench 页面运行时改 GLASS_LIMITS.cssBlurBudget 与 cssBlurBudgetWeak（同值），不改源码
//   --flat-style simple|blur  Phase I：.uh-glass--flat 的样式口径。simple=当前简化版（去 blur+阴影+过渡+高光）；
//                            blur=只去 blur（bench 注入样式恢复阴影/过渡/高光，等价 Phase G 之前的旧 flat）
//   --scenarios long,multi  只跑指定场景（默认两个都跑）；GPU 预算扫描用 long 省时
//
// 口径提醒：CDP 模拟不是真机；本机 GTX 1660 Ti / Intel UHD 也不等于弱端真机。
// 安全：--gpu 只起自己的 Chrome 实例（独立 --user-data-dir、随机端口），跑完关闭并清 profile，不碰用户正在用的浏览器窗口。
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const docs = resolve(root, "apps/docs");
const argv = process.argv.slice(2);
const keep = argv.includes("--keep");
const gpuMode = argv.includes("--gpu");
const outIdx = argv.indexOf("--out");
const outFile = outIdx >= 0 ? argv[outIdx + 1] : null;
// --chrome-flag <flag>（可重复，也支持 --chrome-flag=<flag>）：--gpu 模式下透传给本实例 Chrome 的附加 flag
// 例：node scripts/perf-glass.mjs --gpu --chrome-flag=--force_high_performance_gpu --out scripts/.perf-h-b.json
const extraFlags = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--chrome-flag" && argv[i + 1]) {
    extraFlags.push(argv[i + 1]);
    i++;
  } else if (a.startsWith("--chrome-flag=")) {
    extraFlags.push(a.slice("--chrome-flag=".length));
  }
}
const onlyIdx = argv.indexOf("--only");
const onlyNames = new Set(
  onlyIdx >= 0 && argv[onlyIdx + 1] ? argv[onlyIdx + 1].split(",").map((s) => s.trim()).filter(Boolean) : []
);
const want = (name) => onlyNames.size === 0 || onlyNames.has(name);
const outIdx2 = argv.findIndex((a) => a.startsWith("--tiers"));
const tiersArg =
  outIdx2 >= 0 ? (argv[outIdx2].includes("=") ? argv[outIdx2].split("=")[1] : argv[outIdx2 + 1] || "") : "";
// 弱端模拟档（Phase F 确认卡 REQ-20270102-03 v1 §2）：deviceMemory / hardwareConcurrency / DPR / CPU 节流
const TIERS = {
  mem1: { deviceMemory: 1, hardwareConcurrency: 2, dpr: 2, cpuRate: 6 },
  mem2: { deviceMemory: 2, hardwareConcurrency: 2, dpr: 2, cpuRate: 4 },
  mem4: { deviceMemory: 4, hardwareConcurrency: 2, dpr: 2, cpuRate: 4 },
};
const tierNames = tiersArg
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
for (const t of tierNames) {
  if (!TIERS[t]) throw new Error(`未知弱端档 "${t}"，可选：${Object.keys(TIERS).join(" / ")}`);
}
// Phase I：轮次 / 预算 / flat 样式口径 / 场景子集
const argVal = (name, def) => {
  const i = argv.indexOf(name);
  if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--")) return argv[i + 1];
  const eq = argv.find((a) => a.startsWith(name + "="));
  return eq ? eq.slice(name.length + 1) : def;
};
const roundsRaw = Number(argVal("--rounds", "1"));
const rounds = Number.isFinite(roundsRaw) && roundsRaw >= 1 ? Math.min(50, Math.floor(roundsRaw)) : 1;
const budgetRaw = argVal("--budget", "");
const budgetOverride = budgetRaw === "" ? null : Number(budgetRaw);
if (budgetOverride !== null && (!Number.isFinite(budgetOverride) || budgetOverride < 0)) {
  throw new Error(`--budget 需要非负数字，收到 "${budgetRaw}"`);
}
const flatStyle = argVal("--flat-style", "simple");
if (!["simple", "blur"].includes(flatStyle)) throw new Error(`--flat-style 只支持 simple|blur，收到 "${flatStyle}"`);
const scenarios = argVal("--scenarios", "long,multi")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
for (const s of scenarios) if (!["long", "multi"].includes(s)) throw new Error(`未知场景 "${s}"，可选 long / multi`);
const benchQuery = [
  budgetOverride !== null ? `budget=${budgetOverride}` : "",
  flatStyle !== "simple" ? `flat=${flatStyle}` : "",
]
  .filter(Boolean)
  .join("&");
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
import { GLASS_LIMITS, getGlassRenderer, isGlassContextLost } from "@ui-hub/core";
import { createRoot } from "react-dom/client";
import "@ui-hub/tokens/tokens.css";
import "@ui-hub/tokens/themes.css";
import "@ui-hub/core/glass.css";
import {
  Button, Card, Checkbox, Input, Slider, Switch, Tabs, TabsContent, TabsList, TabsTrigger, ToastProvider,
} from "@ui-hub/ui";

// 捕获全部 WebGL2 context（探测用 + 渲染器共享 context + 探针），记录 contextlost/restored 事件
const origGetContext = HTMLCanvasElement.prototype.getContext;
window.__glassGls = [];
window.__glassCanvases = [];
window.__glEvents = [];
HTMLCanvasElement.prototype.getContext = function (type, ...args) {
  const ctx = origGetContext.call(this, type, ...args);
  if (type === "webgl2" && ctx && !window.__glassGls.includes(ctx)) {
    const idx = window.__glassGls.length;
    window.__glassGls.push(ctx);
    window.__glassCanvases.push(this);
    const tag = this.className || this.tagName.toLowerCase();
    const push = (type) => window.__glEvents.push({ t: Math.round(performance.now()), type, idx, tag });
    this.addEventListener("webglcontextlost", () => push("webglcontextlost"));
    this.addEventListener("webglcontextrestored", () => push("webglcontextrestored"));
  }
  return ctx;
};
window.__gls = () =>
  window.__glassGls.map((c, i) => {
    const cv = window.__glassCanvases[i];
    return {
      i,
      lost: c.isContextLost(),
      tag: cv ? cv.className || cv.tagName.toLowerCase() : "?",
      w: cv ? cv.width : 0,
      h: cv ? cv.height : 0,
    };
  });
// 渲染器共享 context = __glassGls 中画布尺寸被渲染器改写过（>1px）的那个；1×1 的是 probeWebgl2 的临时探测上下文
window.__renderGls = () =>
  window.__glassGls.filter((c, i) => {
    const cv = window.__glassCanvases[i];
    return cv && (cv.width > 1 || cv.height > 1);
  });
// STATS 里的 webgl2 探测用独立上下文，不混进 __glassGls
window.__benchWebgl2 = !!origGetContext.call(document.createElement("canvas"), "webgl2");

const params = new URLSearchParams(location.search);
const scenario = params.get("s") || "long";
document.documentElement.setAttribute("data-uh-theme", params.get("t") || "lumen");
// Phase I：运行时预算覆盖（bench 专用，不改源码；GLASS_LIMITS 未 freeze，可写）
if (params.has("budget")) {
  const b = Number(params.get("budget"));
  if (Number.isFinite(b)) {
    (GLASS_LIMITS as any).cssBlurBudget = b;
    (GLASS_LIMITS as any).cssBlurBudgetWeak = b;
  }
}
// Phase I：flat 样式口径。flat=blur 时注入样式，把 flat 恢复成"只去 blur"（等价 Phase G 之前的旧 flat）
if (params.get("flat") === "blur") {
  const st = document.createElement("style");
  st.id = "bench-flat-blur";
  st.textContent = '.uh-glass--flat, .uh-glass--flat[data-material="glass"] { box-shadow: inset 0 1px 0 color-mix(in srgb, var(--uh-fg) calc(var(--uh-glass-highlight) * 55%), transparent), var(--uh-shadow-card) !important; transition: border-color var(--uh-motion-fast) var(--uh-motion-ease), box-shadow var(--uh-motion-fast) var(--uh-motion-ease), background-color var(--uh-motion-fast) var(--uh-motion-ease) !important; } .uh-glass--flat::before { display: block !important; }';
  document.head.appendChild(st);
}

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
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => existsSync(p));
if (!chrome) throw new Error("找不到 Chrome/Edge，设 CHROME 环境变量");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  // --gpu：非 headless、不加 --disable-gpu（GPU 由本机 Chrome 选真实显卡），独立 user-data-dir，窗口放到屏幕角落。
  const chromeArgs = gpuMode
    ? [
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-extensions",
        "--window-size=1280,800",
        "--window-position=40,40",
        "--force-device-scale-factor=1",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-background-timer-throttling",
        // 关键：headful 窗口被别的窗口遮住时，Chrome 的原生遮挡判定会把页面标成 hidden，
        // rAF 直接停摆 → bench 的 RUN Promise 永远不 resolve（实测卡死 20+ 分钟）。关掉该判定。
        "--disable-features=CalculateNativeWinOcclusion",
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${profile}`,
        ...extraFlags,
        "about:blank",
      ]
    : [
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
      ];
  proc = spawn(chrome, chromeArgs, { stdio: "ignore" });

  let wsUrl = null;
  for (let i = 0; i < 150 && !wsUrl; i++) {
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
      exceptions.push(`${d.text} ${d.exception?.description ?? ""}`.slice(0, 300));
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

  const GPU_INFO = `(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2");
      if (!gl) return { webgl2: false, dpr: devicePixelRatio, ua: navigator.userAgent };
      const e = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        webgl2: true,
        vendor: e ? gl.getParameter(e.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
        renderer: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
        version: gl.getParameter(gl.VERSION),
        dpr: devicePixelRatio,
        screen: [screen.width, screen.height],
        inner: [innerWidth, innerHeight],
        ua: navigator.userAgent,
      };
    } catch (err) {
      return { error: String(err) };
    }
  })()`;

  const STATS = `(() => {
    const glass = [...document.querySelectorAll(".uh-glass")];
    const modes = {};
    const materials = {};
    const reasons = {};
    for (const el of glass) {
      const m = el.getAttribute("data-glass-mode") || "none";
      modes[m] = (modes[m] || 0) + 1;
      const mat = el.getAttribute("data-material") || "none";
      materials[mat] = (materials[mat] || 0) + 1;
    }
    const canvases = document.querySelectorAll("canvas.uh-glass__canvas").length;
    const visibleEls = glass.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
    const visible = visibleEls.length;
    const hasBlur = (el) => {
      const cs = getComputedStyle(el);
      const v = (cs.getPropertyValue("backdrop-filter") || cs.getPropertyValue("-webkit-backdrop-filter") || "").trim();
      return !!v && v !== "none";
    };
    const flatCount = glass.filter((el) => el.classList.contains("uh-glass--flat")).length;
    const activeBlur = glass.filter(hasBlur).length;
    const visibleActiveBlur = visibleEls.filter(hasBlur).length;
    const blurredRects = visibleEls
      .filter(hasBlur)
      .slice(0, 6)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return (el.getAttribute("data-slot") || el.tagName.toLowerCase()) + " " + Math.round(r.width) + "x" + Math.round(r.height);
      });
    const blur = (() => {
      const el = document.querySelector(".uh-glass");
      if (!el) return "none";
      const cs = getComputedStyle(el);
      const v = cs.getPropertyValue("backdrop-filter") || cs.getPropertyValue("-webkit-backdrop-filter") || "";
      return v.trim() || "none";
    })();
    return {
      glassTotal: glass.length,
      glassInViewport: visible,
      flatCount,
      activeBlur,
      visibleActiveBlur,
      blurredRects,
      canvases,
      modes,
      materials,
      blurOnFirst: blur,
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      dpr: devicePixelRatio,
      innerWidth,
      innerHeight,
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: navigator.deviceMemory ?? null,
      webgl2: window.__benchWebgl2 === true,
    };
  })()`;

  // 帧间隔统计：掉帧 = 帧间隔 > 33.4ms（60Hz 下丢 2 帧及以上）；光栅卡顿尖刺 = 帧间隔 > 50ms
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
        const p50 = q(0.5);
        const p95 = q(0.95);
        const max = sorted[sorted.length - 1];
        const dropped = deltas.filter((d) => d > 33.4).length;
        const stalls = deltas.filter((d) => d > 50).length;
        const longTasks = deltas.filter((d) => d > 100).length;
        resolve({
          frames: deltas.length,
          durationMs: Math.round(now - start),
          fps: +((deltas.length) / ((now - start) / 1000)).toFixed(1),
          p50: +p50.toFixed(1),
          p95: +p95.toFixed(1),
          max: +max.toFixed(1),
          droppedFrames: dropped,
          droppedPct: +((dropped / deltas.length) * 100).toFixed(2),
          stallsOver50: stalls,
          stallsOver100: longTasks,
          refreshHzEst: +(1000 / p50).toFixed(1),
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

  // 新 target 跑 webglcontextlost → restoreContext() 复验（headless / GPU 共用）
  const runRestoreScenario = async (label) => {
    const cleanTarget = await send("Target.createTarget", { url: "about:blank" });
    await sleep(500);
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
    const CORE = `({ lost: window.__core?.isGlassContextLost?.(), rendererLost: window.__core?.getGlassRenderer?.()?.contextLost ?? null, available: window.__core?.getGlassRenderer?.()?.available ?? null, surfaces: window.__core?.getGlassRenderer?.()?.surfaceCount ?? null })`;
    const result = {};
    try {
      await csend("Page.enable");
      await csend("Runtime.enable");
      await csend("Page.navigate", { url: `${base}?s=multi&p=${label}` });
      await sleep(2400);
      result.before = await ceval(STATS);
      result.coreBefore = await ceval(CORE);
      result.glsBefore = await ceval("window.__gls ? window.__gls() : []");
      // 只对渲染器共享 context 做 lose/restore（1×1 的 probeWebgl2 探测上下文不参与，避免噪音）；
      // 注意：WEBGL_lose_context 扩展必须在上下文丢失之前取好，丢失后 getExtension() 返回 null。
      await ceval(`(() => {
        window.__glEvents.length = 0;
        window.__targets = window.__renderGls ? window.__renderGls() : [];
        window.__targetExts = window.__targets.map((c) => c.getExtension('WEBGL_lose_context'));
        window.__targetExts.forEach((e) => e && e.loseContext());
        return window.__targets.length;
      })()`);
      await sleep(1000);
      result.afterLoss = await ceval(STATS);
      result.coreAfterLoss = await ceval(CORE);
      result.glsAfterLoss = await ceval("window.__gls ? window.__gls() : []");
      result.eventsAfterLoss = await ceval("window.__glEvents.slice()");
      await ceval("(window.__targetExts || []).forEach((e) => e && e.restoreContext())");
      let events = [];
      let core = null;
      for (let i = 0; i < 30; i++) {
        await sleep(200);
        events = await ceval("window.__glEvents.slice()");
        core = await ceval(CORE);
        if (events.some((e) => e.type === "webglcontextrestored") && core && core.lost === false) break;
      }
      await sleep(1500);
      result.afterRestore = await ceval(STATS);
      result.coreAfterRestore = core;
      result.glsAfterRestore = await ceval("window.__gls ? window.__gls() : []");
      result.eventsAfterRestore = await ceval("window.__glEvents.slice()");
      result.restoredEventCount = result.eventsAfterRestore.filter((e) => e.type === "webglcontextrestored").length;
      result.lostEventCount = result.eventsAfterRestore.filter((e) => e.type === "webglcontextlost").length;
    } finally {
      try {
        cleanWs.close();
      } catch {}
    }
    return result;
  };

  const report = {
    generatedAt: new Date().toISOString(),
    mode: gpuMode ? "real GPU (non-headless Chrome, CDP-driven)" : "CDP emulation (headless Chrome + SwiftShader)",
    extraFlags: [...extraFlags],
    rounds,
    budgetOverride,
    flatStyle,
    scenarios,
    profiles: {},
  };
  const withTimeout = (p, ms) =>
    new Promise((res, rej) => {
      let done = false;
      const t = setTimeout(() => {
        if (done) return;
        done = true;
        rej(new Error(`timed out after ${ms}ms`));
      }, ms);
      p.then(
        (v) => {
          if (done) return;
          done = true;
          clearTimeout(t);
          res(v);
        },
        (e) => {
          if (done) return;
          done = true;
          clearTimeout(t);
          rej(e);
        },
      );
    });
  const medianOf = (arr) => {
    const s = [...arr].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const summarizeNums = (vals) => {
    if (!vals.length) return null;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
    return {
      median: +medianOf(vals).toFixed(2),
      mean: +mean.toFixed(2),
      min: +Math.min(...vals).toFixed(2),
      max: +Math.max(...vals).toFixed(2),
      std: +Math.sqrt(variance).toFixed(2),
      n: vals.length,
    };
  };
  const summarizeRuns = (sRuns) => {
    const out = {};
    for (const k of ["fps", "p50", "p95", "max", "droppedPct", "stallsOver50", "frames"]) {
      const vals = sRuns.map((r) => r.frames[k]).filter((v) => typeof v === "number");
      const sm = summarizeNums(vals);
      if (sm) out[k] = sm;
    }
    return out;
  };
  const runProfile = async (name) => {
    const runs = [];
    const timeouts = [];
    for (let r = 0; r < rounds; r++) {
      const entry = {};
      for (const s of scenarios) {
        await goto(`s=${s}&p=${name}${benchQuery ? "&" + benchQuery : ""}`);
        // 窗口被遮挡 → document.hidden → rAF 停摆 → RUN 永不 resolve。headful 里别的东西会盖上来（实测 7 次里 2 次），
        // 所以先把窗口提到最前再测；提了还 hidden 就报错，不记假数字。
        if (gpuMode) {
          let vis = await evalJs("document.visibilityState");
          for (let i = 0; vis !== "visible" && i < 5; i++) {
            try {
              await send("Page.bringToFront");
            } catch {}
            await sleep(400 + i * 400);
            vis = await evalJs("document.visibilityState");
          }
          if (vis !== "visible") throw new Error(`bench page hidden (visibilityState=${vis}) at ${name}/${s} round ${r + 1} — window occluded even after bringToFront`);
        }
        const stats = await evalJs(STATS);
        // 把 rAF 统计的 Promise 挂到 window 上再 await，避免 CDP 偶发 "Promise was collected"
        await evalJs(`window.__benchRun = ${RUN(s === "long" ? 4000 : 2500)}; 0`);
        let frames = null;
        try {
          frames = await withTimeout(evalJs("window.__benchRun"), Math.max(60000, s === "long" ? 60000 : 30000));
        } catch (e) {
          timeouts.push({ profile: name, scenario: s, round: r + 1, error: String(e.message || e) });
          frames = null;
        }
        entry[s] = { stats, frames };
      }
      runs.push(entry);
    }
    const agg = {};
    for (const s of scenarios) {
      const all = runs.filter((e) => e[s]).map((e) => e[s]);
      const sRuns = all.filter((r) => r.frames); // 超时轮不参与统计，只记在 timeouts
      const summaries = summarizeRuns(sRuns);
      // 代表轮 = p95 最接近 p95 中位数的那轮（单轮数字只作代表，结论看 summaries）
      let pick = sRuns[0] || null;
      const medP95 = summaries.p95?.median;
      if (sRuns.length > 1 && typeof medP95 === "number") {
        let best = Infinity;
        for (const rr of sRuns) {
          const d = Math.abs(rr.frames.p95 - medP95);
          if (d < best) {
            best = d;
            pick = rr;
          }
        }
      }
      agg[s] = {
        stats: pick ? pick.stats : (all[0]?.stats ?? null),
        frames: pick ? pick.frames : null,
        roundCount: sRuns.length,
        timeoutCount: all.length - sRuns.length,
        summaries,
        runs: sRuns,
      };
    }
    if (timeouts.length) report.timeouts = [...(report.timeouts || []), ...timeouts];
    report.profiles[name] = agg;
  };

  // Phase F：弱端模拟档（CDP 模拟，不是真机）。换档时先撤掉上一档的 addScriptToEvaluateOnNewDocument。
  let tierScriptId = null;
  const applyTier = async (name) => {
    const t = TIERS[name];
    if (tierScriptId) {
      try {
        await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: tierScriptId });
      } catch {}
      tierScriptId = null;
    }
    const res = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => ${t.deviceMemory}, configurable: true });
Object.defineProperty(Navigator.prototype, "hardwareConcurrency", { get: () => ${t.hardwareConcurrency}, configurable: true });`,
    });
    tierScriptId = res.identifier ?? null;
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: t.dpr, mobile: false });
    await send("Emulation.setCPUThrottlingRate", { rate: t.cpuRate });
  };
  const runTiers = async (prefix) => {
    report.tiers = [...tierNames];
    for (const name of tierNames) {
      await applyTier(name);
      await runProfile(`${prefix}${name}`);
    }
  };

  if (tierNames.length) {
    if (gpuMode) report.gpu = await evalJs(GPU_INFO);
    await runTiers(gpuMode ? "gpu-" : "");
  } else if (gpuMode) {
    if (onlyNames.size) report.only = [...onlyNames];
    report.gpu = await evalJs(GPU_INFO);
    await enableBaseline();
    // gpu-css：用 prefers-reduced-motion: reduce 让 decideGlass 走纯 CSS 毛玻璃（backdrop-filter），测光栅成本
    if (want("gpu-css")) {
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      await runProfile("gpu-css");
      await send("Emulation.setEmulatedMedia", { features: [] });
    }
    if (want("gpu-webgl")) await runProfile("gpu-webgl");
    if (want("gpu-restore")) report.restoreCheck = await runRestoreScenario("gpu-restore");
  } else {
    if (onlyNames.size) report.only = [...onlyNames];
    // ① 基线：DPR 1、无 CPU 节流、真实 navigator
    if (want("baseline")) {
      await enableBaseline();
      await runProfile("baseline");
    }
    // ② 低端机模拟：DPR 3、CPU 4×、deviceMemory 4、hardwareConcurrency 2
    if (want("lowend")) {
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => 4, configurable: true });
Object.defineProperty(Navigator.prototype, "hardwareConcurrency", { get: () => 2, configurable: true });`,
      });
      await enableLowEnd();
      await runProfile("lowend");
    }
    // ③ webglcontextlost（基线，multi）
    if (want("contextLost")) report.contextLost = await runRestoreScenario("ctxlost");
  }

  if (exceptions.length) {
    failures = exceptions.length;
    report.exceptions = exceptions.slice(0, 10);
  }

  const json = JSON.stringify(report, null, 2);
  if (outFile) writeFileSync(resolve(root, outFile), json, "utf8");
  console.log(json);
} catch (e) {
  failures = 1;
  console.error("perf-glass failed:", e?.stack || e);
} finally {
  try {
    ws?.close();
  } catch {}
  try {
    proc?.kill();
  } catch {}
  try {
    server?.close();
  } catch {}
  // 等自己的 Chrome 退出后再删临时 profile（Windows 会锁文件）
  await sleep(900);
  try {
    profile && rmSync(profile, { recursive: true, force: true });
  } catch {}
  if (!keep) {
    for (const p of [files.html, files.tsx, files.cfg]) {
      try {
        rmSync(p, { force: true });
      } catch {}
    }
    try {
      rmSync(outDir, { recursive: true, force: true });
    } catch {}
  }
}
process.exit(failures ? 1 : 0);
