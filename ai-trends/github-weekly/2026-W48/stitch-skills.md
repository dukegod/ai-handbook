---
title: 'google-labs-code/stitch-skills：官方把产品能力打包成遵循开放标准的 skill 集'
description: 'stitch-skills 深度解读——三插件分组与 16 个 skill、Agent Skills 开放标准的四件套目录结构、三条分发路径、选择性安装的依赖陷阱'
audience: intermediate
difficulty: 🟢
status: published
lastUpdated: 2026-11-23
---

# google-labs-code/stitch-skills：官方把产品能力打包成遵循开放标准的 skill 集

> **TL;DR**：11,980 star、1,475 fork，**本周涨星 +2,683，涨星占存量 22.4%**，本月累计涨星 +3,189，最新版本 **v1.0（2026-05-18）**。TypeScript + Apache-2.0，Google Labs 把自家 Stitch 的能力打包成 **16 个遵循 Agent Skills 开放标准的 skill**，分 Design / Build / Utilities 三个插件。分发从整包到按需都给：Codex 走 marketplace、Claude Code 与 Cursor 走 `npx plugins`、OpenCode 只能手工拷贝。**它同时是「标准扩散」的证据——Anthropic 定规范，Google Labs 出官方实现，第三方 skill 集跟进。**

📅 数据窗口：2026-11-17 ~ 2026-11-23 ｜ 🏷️ Skill 生态 / 官方标准 / Google ｜ 本周涨星 +2,683 ｜ 总 star 11,980

## 是什么

[google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) 是一套为 [Stitch MCP server](https://stitch.withgoogle.com/docs/mcp/setup) 设计的 Agent Skills 集合，README 说它「遵循 [Agent Skills](https://agentskills.io) 开放标准」，可与 Codex、Gemini CLI、Claude Code、Cursor、OpenCode 兼容。

前提写得很硬：**这些 skill 要求 Stitch MCP server 已经在 Agent 环境里配好并跑起来**。skill 本身不含模型能力，它是一层「怎么用 Stitch」的操作规程。

三个插件共 16 个 skill：

- **Design（6 个）**——前端代码转 Stitch 设计、从文本或图片生成新屏幕与变体、管理设计系统（上传 DESIGN.md 并套用主题）、从源码抽出 DESIGN.md、抽自包含静态 HTML、上传本地素材。
- **Build（5 个）**——Stitch 屏幕转 React 组件、转 React Native、用 Remotion 生成走查视频、shadcn/ui 集成指导、React + Vite + TanStack Query 仪表盘。
- **Utilities（5 个）**——生成 DESIGN.md、把含糊的 UI 想法改写成 Stitch 友好的 prompt、合成 SITE.md 宪章、一句 prompt 生成多页站点、生成强调高级感与反通用的 DESIGN.md。

每个 skill 目录结构固定四件套：`SKILL.md`（README 称之为 Agent 的「Mission Control」）、`scripts/`（可执行的校验与网络脚本）、`resources/`（知识库：清单与风格指南）、`examples/`（「金标准」语法正确的参考样例）。

## 技术亮点

**第一，skill 按能力面分插件，而不是按功能平铺。** 三个插件的切分是 Design / Build / Utilities——设计工作流、代码生成、辅助工具，各有 `plugin.json` 和独立 skills 目录。**这比把 skill 全堆在一个目录更适合演进**：只要设计能力就装 `stitch-design`，不用背上 Build 那一包的上下文。

**第二，分发形态从「整包」到「按需」都给齐了。** Codex 走 marketplace，`--sparse` 参数还能只 checkout 需要的路径；Claude Code 用 `npx plugins add … --scope project --target claude-code`，Cursor 用 `--scope workspace --target cursor`；也可以用 `npx skills add` 只装单个 skill。

**第三，它对「装不全会坏」给了明确警告。** README 在选择性安装处标了 IMPORTANT：Stitch Design Skills 之间常有相互依赖，选着装要确保带上所有必需依赖。**这条警告比大多数 skill 仓库的文档都诚实。**

**第四，跨 host 的兼容差异被点名到具体字段。** OpenCode 不吃 `npx plugins`，也不吃 Codex / Claude 的 marketplace 布局，只能手工把 skill 目录拷进 `.opencode/skills/`；而且 **OpenCode 要求 skill 的 `name` frontmatter 是小写 kebab-case 且与目录同名，用了 `stitch::…` 这类命名形式的必须先改名才加载**。

**第五，「什么样的 skill 值得加」被写成了判断标准。** Adding New Skills 一节列了三个候选方向：Validation（把 Stitch HTML 转成其他 UI 框架并校验语法）、Decoupling Data（把静态设计内容拆成外部 mock 数据文件）、Generate Designs（从给定数据生成新屏幕）。**这三类都是「可执行、可校验、有明确产出」的。**

## 后续发展建议

- **判断一：这是「Skill 生态标准化」目前最硬的一条证据，而且时间线清楚。** 2026-W45 是 Anthropic 给出的官方 Skills 规范源，本期是 Google Labs 官方的实现落地，往期 [agent-skills](../2026-W47/agent-skills.md) 是第三方 skill 集跟进。**标准的扩散路径是：一方定规范 → 大厂出官方实现 → 第三方批量跟进。**
- **判断二：官方 skill 集最重要的产出可能不是 skill 本身，而是它的目录结构约定。** 四件套——`SKILL.md` 控流程、`scripts/` 放可执行校验、`resources/` 放知识库、`examples/` 放合法参考样例——**把 skill 从「一段提示词」变成了一个有运行时行为的工程单元**。这与往期 [taste-skill](../2026-W47/taste-skill.md) 把品味写成可执行 checker 是同一条路线。
- **判断三：工具型 skill 的下一个竞争点是「能不能被装进别人的插件市场」。** 它同时给 Codex marketplace、`npx plugins`、OpenCode 手工路径三套方案，本身就是生态碎片化的证据。**内部平台要做 skill 分发层，必须接受「同一个 skill 要多路适配」**，否则每接一个 harness 都要重写安装逻辑。
- **判断四：选择性安装的「依赖完整性」问题需要平台层解。** 它只能给一句 IMPORTANT 警告，让用户自己确保依赖齐全。**这正是 skill 生态下一步该补的机制：可解析的依赖声明 + 安装时的依赖校验。**

**风险与局限**：**最新 release 停在 v1.0（2026-05-18），距今已逾 6 个月，而仓库最近一次提交是 2026-11-20**——**发版节奏和开发节奏明显脱节**：star 在涨，但没有新版本可装，这是选型前必须问清楚的事。**28 个 open issue** 对 11,980 star 算中等；仓库**没有打任何 topics**，在 GitHub 站内几乎不可检索。README 最后一段明确写着「**这不是官方支持的 Google 产品**」，也不在 Google 开源漏洞赏金计划内——**预期它随时可能变**。整套 skill 强依赖 Stitch MCP server 及其凭据，**Stitch 侧的任何变更会直接打到这 16 个 skill 上**。

## 下一步

- 想看标准是怎么定下来的 → [anthropic-skills（往期深读）](../2026-W45/anthropic-skills.md)
- 想看第三方 skill 集怎么跟进 → [agent-skills（往期深读）](../2026-W47/agent-skills.md)
- 想看多 host 分发的另一个样本 → [last30days-skill（本期同期）](./last30days-skill.md)

## 如果你想

- 想理解 skill 该怎么组织成可复用能力单元 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看各家 Agent 工具形态的横向对比 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想看协议层怎么设计可信传递 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
