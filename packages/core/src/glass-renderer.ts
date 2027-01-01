// glass-renderer.ts — WebGL2 液态玻璃渲染器（单 context 单例 + 至多 2 个折射层）
// 依据 docs/design/12-liquid-glass.md §5/§6：
//   · 同屏活跃折射层 ≤ 2，第 3 个起返回 CSS 回退句柄（reason: "budget"）
//   · 单层 ≤ 480×480 且 ≤ 视口 25%，超限直接 CSS
//   · canvas DPR ≤ 1.5；静止且无动画时停 rAF（不空转）
//   · webglcontextlost → 所有句柄降级 CSS 并通知订阅者
// 机制独立手写（圆角矩形 SDF + UV 折射 + 色散 + 顶部高光），不含上游 Tailwind/源码。

import {
  GLASS_LIMITS,
  clampGlassParam,
  glassDpr,
  isGlassSurfaceWithinBudget,
  notifyGlassContextLost,
  readGlassTokens,
  type GlassMode,
} from "./glass";

export type GlassBackdropSource = HTMLCanvasElement | HTMLImageElement | ImageBitmap | OffscreenCanvas;

export interface GlassSurfaceParams {
  /** CSS 像素宽高（≤ GLASS_LIMITS.maxSide） */
  width: number;
  height: number;
  /** 圆角（CSS px） */
  radius: number;
  tint: [number, number, number, number];
  frost: number;
  edge: number;
  refraction: number;
  dispersion: number;
  highlight: number;
}

export type GlassFallbackHandleReason = "no-webgl2" | "context-lost" | "budget" | "size" | "disposed";

export interface GlassSurfaceHandle {
  readonly id: number;
  /** 当前实际模式：句子在上下文丢失/释放后会变回 "css" */
  readonly mode: GlassMode;
  /** CSS 模式的原因（webgl 时为 null） */
  readonly fallbackReason: GlassFallbackHandleReason | null;
  /** 该玻璃面的可见 canvas（仅 webgl 模式非 null；样式由 .uh-glass__canvas 控制） */
  readonly canvas: HTMLCanvasElement | null;
  params(): Readonly<GlassSurfaceParams>;
  /** 局部更新 uniform（夹值后提交；尺寸超预算会降级） */
  update(patch: Partial<GlassSurfaceParams>): void;
  /** 背景纹理源；null → 内置程序化背景 */
  setBackdrop(source: GlassBackdropSource | null): void;
  /** 标脏并请求一帧 */
  render(): void;
  /** 弹簧未收敛期间保持逐帧渲染；收敛后必须置 false（停 rAF） */
  setAnimating(on: boolean): void;
  destroy(): void;
}

export interface GlassRendererOptions {
  /** 每次取背景源（HTMLCanvasElement / ImageBitmap 等）；省略则用内置程序化背景 */
  readBackdrop?: () => GlassBackdropSource | null;
}

const VERT = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uSize;
uniform float uDpr;
uniform float uRadius;
uniform vec4 uTint;
uniform float uEdge;
uniform float uRefraction;
uniform float uDispersion;
uniform float uHighlight;
uniform float uFrost;
uniform float uHasBackdrop;
uniform sampler2D uBackdrop;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec3 backdrop(vec2 uv) {
  vec2 t = clamp(uv, vec2(0.0), vec2(1.0));
  if (uHasBackdrop > 0.5) return texture(uBackdrop, t).rgb;
  vec3 a = vec3(0.16, 0.28, 0.46);
  vec3 b = vec3(0.44, 0.22, 0.52);
  vec3 c = vec3(0.10, 0.46, 0.42);
  float w = 0.5 + 0.5 * sin((t.x * 3.0 + t.y * 2.0) * 3.14159);
  return mix(mix(a, b, t.x), c, w * t.y);
}

vec3 frosted(vec2 uv, float blurPx) {
  vec2 o = vec2(blurPx) / max(uSize, vec2(1.0));
  vec3 s = backdrop(uv) * 2.0;
  s += backdrop(uv + vec2(o.x, 0.0));
  s += backdrop(uv - vec2(o.x, 0.0));
  s += backdrop(uv + vec2(0.0, o.y));
  s += backdrop(uv - vec2(0.0, o.y));
  return s / 6.0;
}

void main() {
  vec2 halfSize = max(uSize * 0.5, vec2(1.0));
  vec2 p = (vUv - 0.5) * uSize;
  float r = clamp(uRadius, 0.0, min(halfSize.x, halfSize.y));
  float d = sdRoundBox(p, halfSize, r);
  if (d > 0.5) discard;

  float e = 1.5;
  vec2 n = normalize(vec2(
    sdRoundBox(p + vec2(e, 0.0), halfSize, r) - sdRoundBox(p - vec2(e, 0.0), halfSize, r),
    sdRoundBox(p + vec2(0.0, e), halfSize, r) - sdRoundBox(p - vec2(0.0, e), halfSize, r)
  ) + vec2(1e-5, 1e-5));

  float edgeBand = smoothstep(-18.0, 0.0, d);
  vec2 lens = p / max(uSize, vec2(1.0));
  vec2 uv = vUv + lens * uRefraction * 0.6 + n * edgeBand * uRefraction * 1.6;
  vec2 disp = n * uDispersion * 0.012 * (0.35 + edgeBand);
  float blurPx = clamp(uFrost * 0.35, 0.0, 16.0);

  float cr = frosted(uv + disp, blurPx).r;
  float cg = frosted(uv, blurPx).g;
  float cb = frosted(uv - disp, blurPx).b;
  vec3 col = vec3(cr, cg, cb);

  col = mix(col, uTint.rgb, uTint.a);

  float rim = smoothstep(-1.2, 0.0, d) * uEdge;
  float top = smoothstep(0.55, 1.0, vUv.y) * uHighlight * 0.35;
  float spec = pow(max(0.0, -n.y), 3.0) * uHighlight * 0.2 * (1.0 - smoothstep(0.0, 0.35, -d / max(halfSize.y, 1.0)));
  col += vec3(1.0) * (rim * 0.6 + top + spec);

  float alpha = smoothstep(0.5, -0.5, d);
  outColor = vec4(col, alpha);
}`;

function clampParams(p: GlassSurfaceParams): GlassSurfaceParams {
  return {
    width: Math.max(1, Math.round(p.width)),
    height: Math.max(1, Math.round(p.height)),
    radius: Math.max(0, p.radius),
    tint: p.tint,
    frost: clampGlassParam(p.frost, 0, 40),
    edge: clampGlassParam(p.edge, 0, 1),
    refraction: clampGlassParam(p.refraction, 0, 0.3),
    dispersion: clampGlassParam(p.dispersion, 0, 1),
    highlight: clampGlassParam(p.highlight, 0, 1),
  };
}

function defaultsFromTokens(): GlassSurfaceParams {
  const t = readGlassTokens();
  return clampParams({
    width: 1,
    height: 1,
    radius: 16,
    tint: t.tint,
    frost: t.frost,
    edge: t.edge,
    refraction: t.refraction,
    dispersion: t.dispersion,
    highlight: t.highlight,
  });
}

let nextSurfaceId = 1;

export class GlassRenderer {
  private gl: WebGL2RenderingContext | null = null;
  private readonly glCanvas: HTMLCanvasElement;
  private program: WebGLProgram | null = null;
  private quad: WebGLBuffer | null = null;
  private attribLoc = 0;
  private uniforms = new Map<string, WebGLUniformLocation | null>();
  private texture: WebGLTexture | null = null;
  private surfaces = new Map<number, SurfaceImpl>();
  private dirty = new Set<number>();
  private raf: number | null = null;
  private lost = false;
  private disposed = false;
  private readBackdropFn: (() => GlassBackdropSource | null) | null = null;
  private listeners = new Set<(lost: boolean) => void>();

  constructor(options: GlassRendererOptions = {}) {
    this.readBackdropFn = options.readBackdrop ?? null;
    this.glCanvas = document.createElement("canvas");
    this.glCanvas.width = 1;
    this.glCanvas.height = 1;
    this.glCanvas.addEventListener("webglcontextlost", this.onContextLost, false);
    this.glCanvas.addEventListener("webglcontextrestored", this.onContextRestored, false);
    try {
      this.gl = this.glCanvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      this.gl = null;
    }
    if (this.gl) this.initResources();
  }

  /** WebGL2 上下文是否就绪 */
  get available(): boolean {
    return this.gl !== null && this.program !== null && !this.lost && !this.disposed;
  }

  get contextLost(): boolean {
    return this.lost;
  }

  get surfaceCount(): number {
    return this.surfaces.size;
  }

  setReadBackdrop(fn: (() => GlassBackdropSource | null) | null): void {
    this.readBackdropFn = fn;
    this.markAllDirty();
  }

  subscribe(listener: (lost: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * 申请一块玻璃面。超预算（同屏 >2 层 / 单层超 480 或超视口 25%）或上下文不可用时，
   * 返回 CSS 回退句柄（canvas 为 null，mode "css"），不抛错。
   */
  acquire(init: Partial<GlassSurfaceParams> & { width: number; height: number }): GlassSurfaceHandle {
    const base = defaultsFromTokens();
    const params = clampParams({ ...base, ...init });
    let reason: GlassFallbackHandleReason | null = null;
    if (this.disposed) reason = "disposed";
    else if (!this.gl || !this.program) reason = "no-webgl2";
    else if (this.lost) reason = "context-lost";
    else if (this.surfaces.size >= GLASS_LIMITS.maxConcurrent) reason = "budget";
    else if (!isGlassSurfaceWithinBudget(params.width, params.height)) reason = "size";
    const surface = new SurfaceImpl(this, nextSurfaceId++, params, reason);
    if (reason === null) {
      this.surfaces.set(surface.id, surface);
      this.dirty.add(surface.id);
      this.schedule();
    }
    return surface;
  }

  /** 立即渲染所有活跃折射层（每层：共享 GL canvas 绘制 → 2D blit 到该层 canvas） */
  renderNow(): void {
    const gl = this.gl;
    if (!gl || !this.program || this.lost || this.disposed) return;
    for (const s of this.surfaces.values()) this.renderSurface(s);
    this.dirty.clear();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.raf !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.raf);
    this.raf = null;
    this.glCanvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.glCanvas.removeEventListener("webglcontextrestored", this.onContextRestored);
    for (const s of [...this.surfaces.values()]) s.destroy();
    this.surfaces.clear();
    this.dirty.clear();
    const gl = this.gl;
    if (gl) {
      try {
        gl.deleteProgram(this.program);
        gl.deleteBuffer(this.quad);
        gl.deleteTexture(this.texture);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        /* context 已丢失时 delete* 可能抛错，忽略 */
      }
    }
    this.gl = null;
    this.program = null;
    this.quad = null;
    this.texture = null;
    notifyGlassContextLost(false);
  }

  // ---------- 内部：资源 ----------

  private initResources(): void {
    const gl = this.gl;
    if (!gl) return;
    try {
      const vs = this.compile(gl.VERTEX_SHADER, VERT);
      const fs = this.compile(gl.FRAGMENT_SHADER, FRAG);
      const program = gl.createProgram();
      if (!vs || !fs || !program) throw new Error("program");
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      this.program = program;
      this.uniforms.clear();
      for (const name of [
        "uSize",
        "uDpr",
        "uRadius",
        "uTint",
        "uEdge",
        "uRefraction",
        "uDispersion",
        "uHighlight",
        "uFrost",
        "uHasBackdrop",
        "uBackdrop",
      ]) {
        this.uniforms.set(name, gl.getUniformLocation(program, name));
      }
      this.quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
      const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      this.attribLoc = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(this.attribLoc);
      gl.vertexAttribPointer(this.attribLoc, 2, gl.FLOAT, false, 0, 0);

      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.useProgram(program);
      gl.uniform1i(this.uniforms.get("uBackdrop") ?? null, 0);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
    } catch {
      this.program = null;
      this.lost = false;
      this.gl = null;
    }
  }

  private compile(type: number, source: string): WebGLShader | null {
    const gl = this.gl;
    if (!gl) return null;
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private renderSurface(s: SurfaceImpl): void {
    const gl = this.gl;
    const program = this.program;
    const canvas = s.canvas;
    const ctx = s.ctx2d;
    if (!gl || !program || !canvas || !ctx) return;

    const dpr = glassDpr();
    const pw = Math.max(1, Math.round(s.values.width * dpr));
    const ph = Math.max(1, Math.round(s.values.height * dpr));
    if (this.glCanvas.width !== pw || this.glCanvas.height !== ph) {
      this.glCanvas.width = pw;
      this.glCanvas.height = ph;
    }
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const p = s.values;
    gl.viewport(0, 0, pw, ph);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.enableVertexAttribArray(this.attribLoc);
    gl.vertexAttribPointer(this.attribLoc, 2, gl.FLOAT, false, 0, 0);

    this.setVec2("uSize", p.width, p.height);
    this.set1f("uDpr", dpr);
    this.set1f("uRadius", p.radius);
    this.setVec4("uTint", p.tint[0], p.tint[1], p.tint[2], p.tint[3]);
    this.set1f("uEdge", p.edge);
    this.set1f("uRefraction", p.refraction);
    this.set1f("uDispersion", p.dispersion);
    this.set1f("uHighlight", p.highlight);
    this.set1f("uFrost", p.frost);

    const source = s.backdrop ?? this.readBackdropFn?.() ?? null;
    const uploaded = this.uploadBackdrop(source);
    this.set1f("uHasBackdrop", uploaded ? 1 : 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    ctx.clearRect(0, 0, pw, ph);
    ctx.drawImage(this.glCanvas, 0, 0, pw, ph, 0, 0, pw, ph);
  }

  private uploadBackdrop(source: GlassBackdropSource | null): boolean {
    const gl = this.gl;
    if (!gl || !this.texture) return false;
    if (!source) return false;
    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      // 同一源每帧都可能变化（视频/滚动背景），统一重传；单层 ≤ 480px 成本可控
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source as TexImageSource);
      return true;
    } catch {
      return false;
    }
  }

  private set1f(name: string, v: number): void {
    const loc = this.uniforms.get(name);
    if (loc) this.gl?.uniform1f(loc, v);
  }

  private setVec2(name: string, x: number, y: number): void {
    const loc = this.uniforms.get(name);
    if (loc) this.gl?.uniform2f(loc, x, y);
  }

  private setVec4(name: string, x: number, y: number, z: number, w: number): void {
    const loc = this.uniforms.get(name);
    if (loc) this.gl?.uniform4f(loc, x, y, z, w);
  }

  // ---------- 内部：调度 ----------

  private anyAnimating(): boolean {
    for (const s of this.surfaces.values()) if (s.animating) return true;
    return false;
  }

  /** 有脏面或任一玻璃面在播弹簧时才排 rAF；静止后自然停帧 */
  private schedule(): void {
    if (this.raf !== null || this.disposed || this.lost || typeof requestAnimationFrame !== "function") return;
    this.raf = requestAnimationFrame(() => {
      this.raf = null;
      this.renderNow();
      if (this.dirty.size > 0 || this.anyAnimating()) this.schedule();
    });
  }

  private markDirty(id: number): void {
    this.dirty.add(id);
    this.schedule();
  }

  /** @internal 供玻璃面句柄使用：标脏并排帧 */
  _markDirty(id: number): void {
    this.markDirty(id);
  }

  /** @internal 供玻璃面句柄使用：摘除该层 */
  _remove(id: number): void {
    this.remove(id);
  }

  private markAllDirty(): void {
    for (const id of this.surfaces.keys()) this.dirty.add(id);
    if (this.surfaces.size) this.schedule();
  }

  private remove(id: number): void {
    this.surfaces.delete(id);
    this.dirty.delete(id);
  }

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.lost = true;
    if (this.raf !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.raf);
    this.raf = null;
    notifyGlassContextLost(true);
    for (const fn of [...this.listeners]) fn(true);
  };

  private onContextRestored = (): void => {
    this.lost = false;
    this.initResources();
    notifyGlassContextLost(false);
    for (const fn of [...this.listeners]) fn(false);
    this.markAllDirty();
  };
}

class SurfaceImpl implements GlassSurfaceHandle {
  readonly id: number;
  readonly canvas: HTMLCanvasElement | null = null;
  readonly ctx2d: CanvasRenderingContext2D | null = null;
  values: GlassSurfaceParams;
  animating = false;
  backdrop: GlassBackdropSource | null = null;
  private reason: GlassFallbackHandleReason | null;
  private readonly renderer: GlassRenderer;
  private destroyed = false;

  constructor(renderer: GlassRenderer, id: number, params: GlassSurfaceParams, reason: GlassFallbackHandleReason | null) {
    this.renderer = renderer;
    this.id = id;
    this.values = params;
    this.reason = reason;
    if (reason === null && typeof document !== "undefined") {
      const c = document.createElement("canvas");
      c.className = "uh-glass__canvas";
      c.setAttribute("aria-hidden", "true");
      c.width = Math.max(1, Math.round(params.width * glassDpr()));
      c.height = Math.max(1, Math.round(params.height * glassDpr()));
      (this as { canvas: HTMLCanvasElement | null }).canvas = c;
      (this as { ctx2d: CanvasRenderingContext2D | null }).ctx2d = c.getContext("2d");
    }
  }

  params(): Readonly<GlassSurfaceParams> {
    return this.values;
  }

  get mode(): GlassMode {
    return this.reason === null && !this.destroyed && !this.renderer.contextLost ? "webgl" : "css";
  }

  get fallbackReason(): GlassFallbackHandleReason | null {
    if (this.destroyed) return "disposed";
    if (this.reason === null && this.renderer.contextLost) return "context-lost";
    return this.reason;
  }

  update(patch: Partial<GlassSurfaceParams>): void {
    if (this.destroyed) return;
    const next = clampParams({ ...this.values, ...patch });
    if (this.reason === null && !isGlassSurfaceWithinBudget(next.width, next.height)) {
      // 尺寸越过预算：本层立刻降级为 CSS（不重建）
      this.reason = "size";
      this.renderer._remove(this.id);
      return;
    }
    this.values = next;
    if (this.reason === null) this.renderer._markDirty(this.id);
  }

  setBackdrop(source: GlassBackdropSource | null): void {
    if (this.destroyed) return;
    this.backdrop = source;
    if (this.reason === null) this.renderer._markDirty(this.id);
  }

  render(): void {
    if (this.destroyed || this.reason !== null) return;
    this.renderer._markDirty(this.id);
  }

  setAnimating(on: boolean): void {
    if (this.destroyed || this.animating === on) return;
    this.animating = on;
    if (on && this.reason === null) this.renderer._markDirty(this.id);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.animating = false;
    this.renderer._remove(this.id);
    if (this.canvas) {
      this.canvas.width = 0;
      this.canvas.height = 0;
      this.canvas.remove();
    }
  }
}

// ---------- 单例 ----------

let shared: GlassRenderer | null = null;
let sharedUnavailable = false;

/**
 * 全局唯一的 WebGL2 渲染器（单 context）。不满足 WebGL2 或初始化失败返回 null。
 * 调用方拿不到 renderer 时直接走 CSS 回退即可。
 */
export function getGlassRenderer(options?: GlassRendererOptions): GlassRenderer | null {
  if (shared) {
    if (options?.readBackdrop) shared.setReadBackdrop(options.readBackdrop);
    return shared;
  }
  if (sharedUnavailable || typeof document === "undefined") return null;
  try {
    const r = new GlassRenderer(options);
    if (!r.available) {
      r.dispose();
      sharedUnavailable = true;
      return null;
    }
    shared = r;
    return shared;
  } catch {
    sharedUnavailable = true;
    return null;
  }
}

export function peekGlassRenderer(): GlassRenderer | null {
  return shared;
}

/** 释放单例（HMR / 测试 / 彻底降级时使用） */
export function disposeGlassRenderer(): void {
  shared?.dispose();
  shared = null;
  sharedUnavailable = false;
}
