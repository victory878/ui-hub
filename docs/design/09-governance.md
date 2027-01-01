# 09 · 治理（谁改、怎么改、何时删）

## 1. 角色

| 角色 | 职责 | 当前人选 |
|---|---|---|
| ui-hub owner（本仓） | 批准 registry 新增 / 改名 / 废弃；合入 `packages/*` | nb master / 指派 |
| 组件 owner | 维护某组件：实现、demo、test、API 变更 | 默认 `ui-hub`，可按组件指派 |
| 项目集成人（每项目 1 个） | 在该项目里接 `@ui-hub/*`、写 `theme-<project>.css`、跑迁移 | mtc: 待定 |
| 视觉复核（按需） | 主题/新组件的视觉检查 | 按需 |

## 2. 新增或修改组件的流程（强制顺序）

1. **提案**（issue / 对话）：报 `id`、`zh`、层（ui/patterns/layout）、为何不能复用已有组件（引用 registry id）。
2. **先改 registry**：加条目 `status: draft`（或对既有组件改 variants/sizes/parts）。
3. **设计**：API（props/tone/variant/parts）写清；小改可跳过独立设计文档（在 registry 的 `notes` 一行）。
4. **实现**：`packages/<层>/src/<id>/`；只 `import` 下层。
5. **demo + test**：`<Comp>.demo.tsx`（docs 用）+ `<Comp>.test.tsx`（至少：默认渲染、每个 variant 渲染、键盘/受控行为）。
6. **升状态**：有实现+demo+test 才可 `beta`；有至少一个产品页在用 → `stable`。
7. **评审**：owner 看 API 一致性（对照 05）、token 合规（lint）、是否重复既有组件。
8. **发布**：minor 升版；在 `PROJECT_PLAN.md` 更新日志记一行。

**没有 registry 条目的组件不得进 `packages/`**（`check-registry.mjs` 拦截）。

## 3. 变更类型与允许谁改

| 变更 | 谁 | 是否破坏性 |
|---|---|---|
| 新增组件 | owner 评审 | 否（minor） |
| 加 variant / size / 可选 prop | 组件 owner | 否 |
| 改 props 名 / 删 prop / 改默认值语义 | owner 评审 | **是**（major，带 deprecation） |
| 改组件外观（不改 token 名） | 组件 owner | 否（minor） |
| 改 semantic token 名 / 删 token | hub owner | **是**（所有主题/组件一起改） |
| 改主题文件 | 项目集成人 | 否（项目内） |
| 改 `themeContract` | hub owner | 是 |

## 4. 版本与废弃

- 每个包 SemVer：`@ui-hub/tokens`、`core`、`ui`、`patterns` 各自版本，Phase 2 统一同版号发（`0.x` 阶段对齐即可）。
- 废弃：`registry` 标 `deprecated` + `deprecatedBy: "<新 id>"`，代码内 `console.warn`（dev only）；**两个 minor 后删除**。
- 删除时：先从配置类（主题映射、文档跳转）移除，再删代码，最后删 registry 条目（保留一条 `_deprecated.json` 记录去向）。
- 破坏性变更在 `docs/design/CHANGELOG.md` 记一条（Phase 2 起建）。

## 5. 主题归属

- 主题是**项目资产**，不是组件资产：`theme-mtc.css` 放 mtc；`themes/lumen.css` 等库内置主题由 hub owner 维护。
- 项目可自由新增自己的主题；**分享给别的项目**需进 hub（`packages/tokens/themes/`）并经 owner 批准。
- 禁止项目在组件上用 `[data-uh-theme]` 分支。

## 6. PR 检查清单（人工 + 脚本）

- [ ] `registry/components.json` 已更新（新 id / 状态 / source / demo / usedBy）
- [ ] `scripts/check-layers.mjs` 通过（无反向/跨层）
- [ ] `scripts/check-tokens.mjs` 通过（无字面值、无 primitive 直引）
- [ ] `scripts/check-registry.mjs` 通过（文件存在 + demo）
- [ ] 新组件有 test，至少覆盖默认渲染 + 每个 variant
- [ ] demo 根节点有 `data-slot`
- [ ] 新增/改名有中文名 `zh`，且不和既有 `zh` 冲突
- [ ] 不自动 commit；提交信息带 `ui-hub:` 前缀 + 影响层
- [ ] `PROJECT_PLAN.md` 更新日志 + 状态变化

## 7. 与全局规则的关系

- 继承 `~/.agents/AGENTS.md`：需求确认门、不自动 commit/push/deploy、不读 secrets、交付文档落目标项目受控目录（本仓 `docs/design/`）。
- nb master 决策门不变：改范围、破坏性变更、删旧、发布、同步到 mtc 仓库——都要请示。
- 本文件未覆盖的事：以 `PROJECT_PLAN.md` 的「关键决策与边界」为准；冲突时取更严。
