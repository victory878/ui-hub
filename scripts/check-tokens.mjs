// check-tokens: tokens.json / dist 产物 / CSS 零硬编码 断言（pnpm check:tokens）
// 涵盖 12-liquid-glass.md §3 的 9 个 glass 键（含 Phase C 的 glass.brand）与生成物完整性。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (msg) => errors.push(msg);
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const tokens = JSON.parse(read("packages/tokens/tokens.json"));
const semantic = tokens.tiers.semantic;
const contract = tokens.themeContract;
const themes = tokens.themes;

// ---------- 1. glass 九键：存在 + 默认值 + 合法范围 ----------
const GLASS_DEFAULTS = {
  "glass.tint": "rgba(255, 255, 255, 0.12)",
  "glass.brand": "#2563eb",
  "glass.frost": "12px",
  "glass.edge": "0.35",
  "glass.refraction": "0.08",
  "glass.dispersion": "0.40",
  "glass.highlight": "0.50",
  "glass.spring.stiffness": "420",
  "glass.spring.damping": "26",
};
for (const [k, val] of Object.entries(GLASS_DEFAULTS)) {
  if (!(k in semantic)) fail(`semantic 缺 glass 键: ${k}`);
  else if (semantic[k] !== val) fail(`${k} 默认值应为 ${val}，实际 ${semantic[k]}`);
  if (!contract.includes(k)) fail(`themeContract 缺 glass 键: ${k}`);
}
const glassKeys = Object.keys(semantic).filter((k) => k.startsWith("glass."));
if (glassKeys.length !== 9) fail(`glass semantic 键应恰好 9 个，实际 ${glassKeys.length}: ${glassKeys.join(", ")}`);
if (!/^#[0-9a-f]{6}$/i.test(String(semantic["glass.brand"]))) fail(`glass.brand 必须是 6 位 hex，实际 ${semantic["glass.brand"]}`);
const primGlass = JSON.stringify(tokens.tiers.primitive).match(/glass/i);
if (primGlass) fail("primitive 层不应出现 glass（glass 只进 semantic，见 12-liquid-glass.md §3）");

const num = (k) => parseFloat(String(semantic[k] ?? "").replace(/px$/, ""));
if (!/^rgba?\(/.test(String(semantic["glass.tint"]))) fail("glass.tint 必须是 rgba()/rgb() 值");
if (!/^\d+(\.\d+)?px$/.test(String(semantic["glass.frost"]))) fail("glass.frost 必须是 px 值");
for (const k of ["glass.edge", "glass.highlight"]) {
  const n = num(k);
  if (!(n >= 0 && n <= 1)) fail(`${k} 应在 0–1，实际 ${semantic[k]}`);
}
{
  const r = num("glass.refraction");
  if (!(r >= 0 && r <= 0.3)) fail(`glass.refraction 应在 0–0.3，实际 ${semantic["glass.refraction"]}`);
  const d = num("glass.dispersion");
  if (!(d >= 0 && d <= 1)) fail(`glass.dispersion 应在 0–1，实际 ${semantic["glass.dispersion"]}`);
  if (!(num("glass.spring.stiffness") > 0)) fail("glass.spring.stiffness 必须 > 0");
  if (!(num("glass.spring.damping") > 0)) fail("glass.spring.damping 必须 > 0");
}

// ---------- 1b. glass.brand：六主题逐主题覆盖 + 玻璃表层对比度 ≥ 4.5（Phase C, 1B） ----------
{
  const prim = tokens.tiers.primitive.color;
  const parseColor = (s) => {
    s = String(s).trim();
    let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) {
      let h = m[1];
      if (h.length === 3) h = h.split("").map((c) => c + c).join("");
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1);
    }
    m = s.match(/^rgba?\(([^)]+)\)$/i);
    if (m) {
      const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
      return [p[0], p[1], p[2], p[3] ?? 1];
    }
    m = s.match(/^var\(--uh-color-([a-z0-9-]+)-(\d+)\)$/);
    if (m && prim[m[1]] && prim[m[1]][m[2]]) {
      const h = prim[m[1]][m[2]].replace("#", "");
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1);
    }
    return null;
  };
  const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const themeNames = Object.keys(themes);
  for (const name of themeNames) {
    const th = themes[name];
    const o = th.overrides || {};
    if (!o["glass.brand"]) fail(`主题 ${name} 未覆盖 glass.brand（六主题逐主题覆盖）`);
    const brand = parseColor(o["glass.brand"] ?? semantic["glass.brand"]);
    const bg = parseColor(o["bg.canvas"] ?? semantic["bg.canvas"]);
    const tint = parseColor(o["glass.tint"] ?? semantic["glass.tint"]);
    if (!brand || !bg || !tint) {
      fail(`主题 ${name}: glass.brand 对比度无法解析（brand=${o["glass.brand"]} bg=${o["bg.canvas"]} tint=${o["glass.tint"]}）`);
      continue;
    }
    const surface = over(tint, bg);
    const ratio = contrast(brand, surface);
    if (ratio < 4.5) fail(`主题 ${name}: glass.brand 在玻璃表层对比度 ${ratio.toFixed(2)} < 4.5`);
    // 原 brand 不得被玻璃需求改动（1B：玻璃专用 token，不动全站 brand）
  }
  const lockedBrand = { lumen: "#0f8f7a", console: "#1f6feb" };
  for (const [name, expected] of Object.entries(lockedBrand)) {
    const actual = themes[name]?.overrides?.brand;
    if (String(actual).toLowerCase() !== expected) fail(`主题 ${name} 的 brand 被改动：应为 ${expected}，实际 ${actual}`);
  }
}

// ---------- 2. themeContract 与 semantic 对齐 ----------
for (const k of contract) if (!(k in semantic)) fail(`themeContract 键不在 semantic: ${k}`);
for (const k of Object.keys(semantic)) if (!contract.includes(k)) fail(`semantic 键未进 themeContract: ${k}`);
const dup = contract.filter((k, i) => contract.indexOf(k) !== i);
if (dup.length) fail(`themeContract 有重复键: ${[...new Set(dup)].join(", ")}`);

// ---------- 3. 主题覆盖只写 themeContract 里的键 ----------
for (const [name, theme] of Object.entries(themes)) {
  for (const k of Object.keys(theme.overrides || {})) {
    if (!contract.includes(k)) fail(`主题 ${name} 覆盖了非契约键: ${k}`);
  }
}

// ---------- 4. dist 产物 ----------
const tokensCssPath = "packages/tokens/dist/tokens.css";
const themesCssPath = "packages/tokens/dist/themes.css";
const manifestPath = "packages/tokens/dist/manifest.json";
for (const p of [tokensCssPath, themesCssPath, manifestPath]) if (!fs.existsSync(path.join(root, p))) fail(`dist 缺失: ${p}（先跑 pnpm tokens）`);
if (fs.existsSync(path.join(root, tokensCssPath))) {
  const tokensCss = read(tokensCssPath);
  const themesCss = read(themesCssPath);
  const manifest = JSON.parse(read(manifestPath));
  const vars = new Set([...`${tokensCss}\n${themesCss}`.matchAll(/(--uh-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  for (const k of Object.keys(semantic)) {
    const v = `--${tokens.prefix || "uh"}-${k.replace(/\./g, "-")}`;
    if (!vars.has(v)) fail(`semantic 键未生成 CSS 变量: ${v}`);
  }
  const manifestKeys = Array.isArray(manifest.semantic) ? manifest.semantic : Object.keys(manifest.semantic);
  for (const k of manifestKeys) if (!(k in semantic)) fail(`manifest.semantic 多出键: ${k}`);
  for (const k of Object.keys(semantic)) if (!manifestKeys.includes(k)) fail(`manifest.semantic 缺键: ${k}`);
  // 自引用
  for (const [label, css] of [["tokens.css", tokensCss], ["themes.css", themesCss]]) {
    for (const m of css.matchAll(/(--uh-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      const [, name, value] = m;
      if (new RegExp(`var\\(\\s*${name}\\s*[,)]`).test(value)) fail(`${label} 自引用: ${name}: ${value.trim()}`);
    }
  }
  // 主题块存在
  for (const [name, theme] of Object.entries(themes)) {
    if (!Object.keys(theme.overrides || {}).length) continue;
    if (!themesCss.includes(`[data-${tokens.prefix || "uh"}-theme="${name}"]`)) fail(`themes.css 缺主题块: ${name}`);
  }
}

// ---------- 5. 组件 CSS 零硬编码色值 + 变量可解析 ----------
const cssFiles = [
  "packages/ui/src/ui.css",
  "packages/ui/src/ui-ext.css",
  "packages/ui/src/ui-glass.css",
  "packages/patterns/src/patterns.css",
  "packages/patterns/src/patterns-ext.css",
  "packages/core/src/glass.css",
].filter((p) => fs.existsSync(path.join(root, p)));
const distCss = ["tokens.css", "themes.css"].map((f) => read(path.join("packages/tokens/dist", f))).join("\n");
const defined = new Set([
  ...[...distCss.matchAll(/(--uh-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
  ...[...cssFiles.flatMap((p) => [...read(p).matchAll(/(--uh-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))],
]);
// 组件运行时用 style / setProperty 注入的局部变量（扫描 ts/tsx 里出现的 --uh-* 字面量）
const codeDirs = ["packages/ui/src", "packages/patterns/src", "packages/core/src"].map((d) => path.join(root, d));
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}
for (const f of codeDirs.flatMap((d) => walk(d))) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/--uh-[a-z0-9-]+/g)) defined.add(m[0]);
}
for (const rel of cssFiles) {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/g)) {
    const line = css.slice(0, m.index).split("\n").length;
    fail(`${rel} 硬编码色值: ${m[0]} (约第 ${line} 行)`);
  }
  for (const m of css.matchAll(/var\(\s*(--uh-[a-z0-9-]+)\s*(,)?/g)) {
    if (m[2]) continue; // 带兜底值，跳过
    if (!defined.has(m[1])) fail(`${rel} 引用了未定义的令牌: ${m[1]}`);
  }
}

// ---------- 6. glass.brand 使用边界（Phase C, 1B）：玻璃表皮才用 --uh-glass-brand ----------
const glassScopedCss = ["packages/ui/src/ui-glass.css", "packages/core/src/glass.css"].filter((p) => fs.existsSync(path.join(root, p)));
const nonGlassScopedCss = ["packages/ui/src/ui.css", "packages/ui/src/ui-ext.css", "packages/patterns/src/patterns.css", "packages/patterns/src/patterns-ext.css"].filter((p) => fs.existsSync(path.join(root, p)));
for (const rel of glassScopedCss) {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, "");
  if (/var\(\s*--uh-brand(?![a-z0-9-])/.test(css)) fail(`${rel} 玻璃表皮不得直接引用 --uh-brand（应用 --uh-glass-brand）`);
}
for (const rel of nonGlassScopedCss) {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const n of ["--uh-glass-brand", "--uh-glass-tint", "--uh-glass-frost", "--uh-glass-edge", "--uh-glass-refraction", "--uh-glass-dispersion", "--uh-glass-highlight"]) {
    if (new RegExp(`var\\(\\s*${n}\\s*[,)]`).test(css)) fail(`${rel} 非玻璃样式不得引用玻璃令牌: ${n}`);
  }
}
for (const dir of ["packages/ui/src", "packages/patterns/src"]) {
  for (const f of walk(path.join(root, dir))) {
    const code = fs.readFileSync(f, "utf8");
    if (/(===|!==|==|!=)\s*["'`][^"'`]*data-uh-theme|data-uh-theme\s*=(?!=)|getAttribute\(\s*["']data-uh-theme/.test(code)) fail(`${path.relative(root, f)} 禁止按主题写条件分支（差异只能回主题覆盖）`);
  }
}

if (errors.length) {
  console.error(`check-tokens: ${errors.length} 个错误`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `check-tokens: OK — ${Object.keys(semantic).length} semantic（含 9 glass），themeContract ${contract.length}，${cssFiles.length} 份组件 CSS 零硬编码`
);
