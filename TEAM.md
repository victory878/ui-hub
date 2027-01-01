# TEAM — ui-hub（前端总站）

| 角色 | 席位 / 模型 | 职责 | 备注 |
|------|------------|------|------|
| Owner | nb master | 拍板范围、验收、是否 commit/push | 需求确认门 |
| Lead | lead（agent-fusion / dsh） | 立项、拆相、分派、验收、跨仓协调 | 本会话 |
| 设计席（Phase 1） | Paseo `antigravity` / `gemini-4-neon`（thinking: high, mode: accept-edits） | 总站架构、tokens、组件清单与变体矩阵、规则、主题机制、文档站 IA、命名语言、mtc 迁移方案 | 只写设计包，不改 mtc |
| 实施席（Phase 2+） | 待定（claude-mtc / claude） | 建库、站点、mtc 试点替换 | 由 Lead 在 Phase 1 评审后分派 |
| 独立复核 | 待定（换上下文/席位） | 复核设计包与替换 diff，不自我证明 | 高风险节点必设 |

## 需求确认门
- 已确认（m00127）：前端总站做独立项目；跨项目共用组件规则；各项目可主题变形；MTC 作为试点；先设计（用 Gemini），后统一替换。
- 待确认：组件层底座选型（沿用 shadcn/Radix 还是自建 React 组件）、文档站形态（自建静态站 vs 文档框架）。
