// check-themes: 六主题的 glass 覆盖断言（12-liquid-glass.md §4）
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const errors = [];
const fail = (msg) => errors.push(msg);

const tokens = JSON.parse(read("packages/tokens/tokens.json"));
const themes = tokens.themes;
const prefix = tokens.prefix || "uh";
const semantic = tokens.tiers.semantic;
const themesCss = fs.existsSync(path.join(root, "packages/tokens/dist/themes.css")) ? read("packages/tokens/dist/themes.css") : "";

// §4 规定的 glass 覆盖（alpha / 数值 / px）；Phase C 1B：glass.brand 六主题逐主题覆盖
const EXPECTED = {
  default: { brand: "#2563eb" },
  lumen: { tint: 0.22, edge: 0.5, refraction: 0.1, brand: "#0d7f6d" },
  caliber: { dispersion: 0.65, tint: 0.1, brand: "#1d4ed8" },
  console: { tint: 0.07, frost: "16px", highlight: 0.25, refraction: 0, brand: "#1465e2" },
  editorial: { frost: "8px", refraction: 0.04, dispersion: 0.15, edge: 0.5, brand: "#b45309" },
  nocturne: { tint: 0.09, dispersion: 0.55, highlight: 0.3, brand: "#5b8def" },
};
const GLASS_SHORT = ["tint", "frost", "edge", "refraction", "dispersion", "highlight", "brand", "spring.stiffness", "spring.damping"];

for (const name of ["default", "lumen", "caliber", "console", "editorial", "nocturne"]) {
  if (!themes[name]) fail(`缺主题: ${name}`);
}
const extraThemes = Object.keys(themes).filter((n) => !(n in EXPECTED));
if (extraThemes.length) fail(`出现未登记主题: ${extraThemes.join(", ")}`);

const parseAlpha = (v) => {
  const m = /^rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\s*\)$/.exec(String(v).trim());
  if (m) return Number(m[1]);
  if (/^rgb\(\s*255\s*,\s*255\s*,\s*255\s*\)$/.test(String(v).trim())) return 1;
  return NaN;
};

for (const [name, exp] of Object.entries(EXPECTED)) {
  const theme = themes[name];
  if (!theme) continue;
  const actualGlass = {};
  for (const k of Object.keys(theme.overrides || {})) {
    if (!k.startsWith("glass.")) continue;
    const short = k.slice("glass.".length);
    if (!GLASS_SHORT.includes(short)) fail(`主题 ${name} 覆盖了非法 glass 键: ${k}`);
    else actualGlass[short] = theme.overrides[k];
  }
  // 1) 覆盖键集合与 §4 完全一致
  const got = Object.keys(actualGlass).sort().join(",");
  const want = Object.keys(exp).sort().join(",");
  if (got !== want) fail(`主题 ${name} 的 glass 覆盖键应为 [${want}]，实际 [${got}]`);
  // 2) 值一致
  for (const [short, wantVal] of Object.entries(exp)) {
    if (!(short in actualGlass)) continue;
    const val = actualGlass[short];
    if (short === "tint") {
      const a = parseAlpha(val);
      if (Number.isNaN(a)) fail(`主题 ${name} glass.tint 应为 rgba(255,255,255,α)，实际 ${val}`);
      else if (Math.abs(a - wantVal) > 1e-9) fail(`主题 ${name} glass.tint α 应为 ${wantVal}，实际 ${a}`);
    } else if (short === "frost") {
      if (val !== wantVal) fail(`主题 ${name} glass.frost 应为 ${wantVal}，实际 ${val}`);
    } else if (short === "brand") {
      if (String(val).toLowerCase() !== String(wantVal).toLowerCase()) {
        fail(`主题 ${name} glass.brand 应为 ${wantVal}，实际 ${val}`);
      }
    } else {
      if (Math.abs(Number(val) - wantVal) > 1e-9) fail(`主题 ${name} glass.${short} 应为 ${wantVal}，实际 ${val}`);
    }
  }
  // 3) 覆盖的键都必须属于 glass（除 glass 外只在既有主题基线里出现）
  const NON_GLASS_ALLOWED = new Set([
    "bg.canvas", "bg.surface", "bg.subtle", "bg.muted", "bg.elevated", "bg.overlay",
    "fg", "fg.muted", "fg.subtle", "fg.disabled", "fg.on-brand",
    "border", "border.strong", "border.subtle", "focus.ring",
    "brand", "brand.hover", "brand.soft", "brand.fg",
    "success", "success.soft", "success.border", "success.fg",
    "warning", "warning.soft", "warning.border", "warning.fg",
    "danger", "danger.soft", "danger.border", "danger.fg",
    "info", "info.soft", "info.border", "info.fg",
    "radius.control", "radius.card", "radius.popover", "radius.pill",
    "shadow.card", "shadow.popover", "shadow.none", "border.width",
    "font.sans", "font.mono", "text.xs", "text.sm", "text.md", "text.lg", "text.xl", "text.2xl",
    "weight.normal", "weight.medium", "weight.semibold", "leading.tight", "leading.normal",
    "pad.control-x", "pad.control-y", "pad.card", "pad.section", "gap.inline", "gap.stack",
    "control.h.sm", "control.h.md", "control.h.lg", "density.scale",
    "motion.duration", "motion.ease", "motion.fast", "motion.slow", "motion.xslow",
    "z.sticky", "z.dropdown", "z.overlay", "z.modal", "z.toast", "z.tooltip",
  ]);
  for (const k of Object.keys(theme.overrides || {})) {
    if (!k.startsWith("glass.") && !NON_GLASS_ALLOWED.has(k)) fail(`主题 ${name} 覆盖了未知键: ${k}`);
  }
  // 4) 生成物里出现对应声明
  if (name !== "default") {
    const block = new RegExp(`\\[data-${prefix}-theme="${name}"\\]\\s*\\{([\\s\\S]*?)\\}`).exec(themesCss);
    if (!block) fail(`themes.css 缺主题块: ${name}`);
    else {
      for (const [short, val] of Object.entries(actualGlass)) {
        const varName = `--${prefix}-glass-${short.replace(/\./g, "-")}`;
        const re = new RegExp(`${varName}\\s*:\\s*${String(val).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*;`);
        if (!re.test(block[1])) fail(`themes.css 主题 ${name} 缺声明 ${varName}: ${val}`);
      }
    }
  }
}

// 5) 硬性规则：console / editorial 的 refraction 归 0 或低位；default 仅可覆盖 glass.brand 且与 semantic 基线一致；spring 不进主题
if (themes.default) {
  const dKeys = Object.keys(themes.default.overrides || {});
  const extra = dKeys.filter((k) => k !== "glass.brand");
  if (extra.length) fail(`default 主题除 glass.brand 外不应有覆盖: ${extra.join(", ")}`);
  if (semantic["glass.brand"] && themes.default.overrides?.["glass.brand"] !== semantic["glass.brand"]) {
    fail("default 的 glass.brand 应与 semantic glass.brand 基线一致");
  }
  if (dKeys.length === 0) fail("default 主题需显式覆盖 glass.brand（与 semantic 基线一致）");
}
if (Number(themes.console?.overrides?.["glass.refraction"]) !== 0) fail("console 的 glass.refraction 必须为 0");
if (Number(themes.editorial?.overrides?.["glass.refraction"]) >= 0.05) fail("editorial 的 glass.refraction 应 < 0.05（纸面不做折射）");
for (const [name, theme] of Object.entries(themes)) {
  for (const k of ["glass.spring.stiffness", "glass.spring.damping"]) {
    if (k in (theme.overrides || {})) fail(`主题 ${name} 不应覆盖 ${k}（弹簧是 JS 常量，不走主题）`);
  }
}
if (!semantic["glass.tint"]) fail("semantic 缺 glass 基线");

if (errors.length) {
  console.error(`check-themes: ${errors.length} 个错误`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check-themes: OK — ${Object.keys(themes).length} 套主题 glass 覆盖符合 12-liquid-glass.md §4`);
