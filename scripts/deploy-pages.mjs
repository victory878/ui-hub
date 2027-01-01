#!/usr/bin/env node
// 构建文档站，并把 apps/docs/dist 的「根目录内容」作为单提交推到 gh-pages 分支。
// 不依赖 GitHub Actions（当前 gh CLI token 无 workflow scope）。
// 用法：pnpm deploy:pages
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const isWin = process.platform === "win32";
const out = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { cwd: root, encoding: "utf8", ...opts }).trim();

// 1. 构建（tokens 生成 + vite build → apps/docs/dist）
execFileSync("pnpm", ["build"], { cwd: root, stdio: "inherit", shell: isWin });

const dist = path.join(root, "apps", "docs", "dist");
const indexHtml = path.join(dist, "index.html");
if (!existsSync(indexHtml)) {
  console.error(`deploy:pages 找不到构建产物：${indexHtml}`);
  process.exit(1);
}

// 2. 用临时 index 把 dist 当成仓库根写一个 tree，再 commit-tree → push gh-pages
const tmp = mkdtempSync(path.join(tmpdir(), "uihub-pages-"));
const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, "index") };
try {
  execFileSync("git", [`--work-tree=${dist}`, "add", "-A", "-f", "."], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  const tree = out("git", ["write-tree"], { env });
  const msg = `docs: deploy ${new Date().toISOString()}`;
  const commit = out("git", ["commit-tree", tree, "-m", msg], { env });
  const remote = out("git", ["remote", "get-url", "origin"]);
  execFileSync("git", ["push", "--force", remote, `${commit}:refs/heads/gh-pages`], {
    cwd: root,
    stdio: "inherit",
  });
  console.log(`gh-pages = ${commit}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
