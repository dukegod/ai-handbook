---
title: 'cursor/plugins 深读：官方插件规范 + 234 个插件条目，插件生态的「目录级」标准'
description: 'cursor/plugins 用 .cursor-plugin/plugin.json 定义插件清单、marketplace.json 索引全量条目，仓库收录官方与第三方插件共 234 个（third_party 下 216 个），涵盖开发工具、第三方 SaaS 集成与 agent 工作流'
audience: beginner
difficulty: 🟢
status: published
lastUpdated: 2026-12-07
---

# cursor/plugins 深读

> **TL;DR**：本周涨星 **+1,798**（涨星/存量 8.1%），存量 22,186，2026-01-23 建仓。这个仓库本身不是产品，是**插件生态的目录级标准**——每个插件是根目录下一个独立子目录，带一份 `.cursor-plugin/plugin.json` 清单；根目录的 `.cursor-plugin/marketplace.json` 索引全部条目。目前收录 **234 个**插件，其中 `third_party/` 下 **216 个**是第三方贡献的 SaaS 集成。**仓库没有 LICENSE 文件**（license 为 null）。

## 是什么

README 第一句：「面向常用开发工具、框架和 SaaS 产品的 Cursor 官方插件。」

结构上是两层规范：

```text
.cursor-plugin/
└── marketplace.json          # 市场清单，列出所有插件
<plugin-name>/
└── .cursor-plugin/
    └── plugin.json           # 单插件清单
```

每个插件是根目录下的独立目录，自带清单文件。README 的表格列出每个插件的 `name`、目录、作者、分类和**来自市场的 `description`**——**描述是从清单读出来的，不在目录里手写**，说明规范定义了元数据的唯一来源。

条目分三类：

**一、官方与团队工作流类**（约 18 个）。最值得看的是 `create-plugin`——**脚手架并校验 agent 插件**，等于官方提供了插件开发的入口工具。其余包括：`teaching`（技能映射与学习复盘）、`continual-learning`（**用转录驱动的增量记忆更新 `AGENTS.md`，只保留高信号要点**）、`cursor-team-kit`（CI、评审、发布、本地自动化和验证的团队流程）、`thermos`（「热核分支评审」：深度安全 / 正确性审计、严苛质量 rubric、并行子 agent、可选产出可合并 PR）、`ralph-loop`（用 Ralph Wiggum 技巧做迭代式自指循环）、`agent-compatibility`（CLI 驱动的仓库兼容性扫描 + 审计文档是否与现实相符）、`cli-for-agent`（**给 coding agent 可靠调用的 CLI 设计模式**：参数、含示例的 help、管道、错误、幂等、dry-run）、`pr-review-canvas`、`docs-canvas`、`cursor-sdk`（TypeScript SDK）、`origin-apps`（**要求先拉取最新 spec 再动手**，含凭据、scope、webhook、分页、错误规则）、`orchestrate`（**把大任务扇出给并行的云端 agent**，含规划者、执行者、验证者和结构化交接）、`advisor`（**重大决策前、卡住时、宣布完成前，去咨询一个更强的模型**）。

**二、第三方团队贡献的工作流**（`pstack`、`dyl-stack` 等）。`dyl-stack` 值得单看——它把「Dylan 的 agent 风格」建在 `pstack` 之上：追根因而非打症状补丁、The Algorithm before design、精简且可验证的交付、能直接粘贴的 PR 评审、以及**带视觉评委的 Figma 到 UI 转换**。

**三、SaaS 集成**（`third_party/` 下 216 个）。覆盖 GitHub 之外的完整办公与业务面：Gmail、Google Drive / Calendar / Docs / Sheets / Slides / Ads / Analytics、Playwright、Salesforce、HubSpot、Intercom、Zoom、X、Gong、DocuSign、Navan、Profound 等。

## 技术亮点

**一、清单文件名本身就是规范。** `.cursor-plugin/plugin.json` 用一个固定的相对路径承载插件元数据，根目录 `.cursor-plugin/marketplace.json` 承载全量索引。**这是把「插件怎么组织」从各家自定义收敛成一个可脚本化的目录约定**——`create-plugin` 负责脚手架和校验，意味着规范不只写在文档里，还写进了工具。

**二、作者字段有信任锚点。** README 有一段专门说明：**表格里的作者值与各插件 `plugin.json` 的 `author.name` 一致，Cursor 在清单里署的是 `plugins@cursor.com`**。这条看似琐碎，但它给了一个可校验的一致性约束——**生态要可信，先让「谁写的」这件事在数据层面无法含糊**。

**三、插件内容本身覆盖了 agent 工程的关键决策点。** 把上面的条目按主题归类，会发现这个仓库其实是**一份 agent 工程的实践清单**：

| 主题 | 代表插件 | 解决什么 |
| --- | --- | --- |
| 上下文维护 | `continual-learning` | 增量更新 `AGENTS.md`，只留高信号要点 |
| 工具设计 | `cli-for-agent` | 让 CLI 对 agent 可靠：幂等、dry-run、结构化错误 |
| 编排 | `orchestrate`、`ralph-loop` | 并行扇出、迭代循环 |
| 验收 | `thermos`、`advisor`、`agent-compatibility` | 严苛评审、强模型复核、文档与现实对齐 |
| 集成 | `third_party/` 216 个 | 真实系统的读写 |

`origin-apps` 里那条「**先拉最新 spec 再遵循规则**」，以及 `agent-compatibility` 本身讲的是同一件事：**agent 面对会变的外部契约，正确做法是拉最新的、校验过的，而不是凭记忆里的旧规则**。

**四、分类体系克制。** 只有 `Utilities` / `Developer Tools` / `Productivity` / `Integrations` 四类。分类过细会让插件无处安放，过粗则无法检索——四类是合理折中。

## 后续发展建议

**技术判断：插件规范战正在从「各家自定义」走向「目录级收敛」，但仍处于早期。**

W44 记的是「插件层规范战先于协议开打」，W45 是「Skill 生态吞掉周榜 13/16」，W49 记了官方 skill 的分发矩阵战。本期 Cursor 把插件规范做成仓库里可复制的目录约定，**且同时开放给第三方**——这是第一次出现「官方定标准 + 社区填内容」的完整形态。

三条建议：

- **内部平台要建插件体系，优先定「目录约定 + 清单文件」而不是「注册中心」。** Cursor 的做法是**目录结构即规范**：`plugin.json` 在固定路径、字段固定、索引文件固定。好处是任何工具（包括 agent 自己）都能读写和校验，不需要中心服务。这与 [openui](./openui.md) 的「受控渲染」、[awesome-design-md](./awesome-design-md.md) 的「固定 9 段格式」是同一个思路：**用文件格式换掉运行时协商**。
- **把「元数据唯一来源」写进规范。** `description` 只能来自清单而不是目录内的手写文件，这条约束消除了不一致的根源。内部插件生态早期就要立这个规矩。
- **插件目录应该成为实践清单，而不是功能货架。** `cli-for-agent`、`continual-learning`、`advisor`、`agent-compatibility` 直接对应 agent 工程里最容易踩坑的几个点。**一个健康的插件生态会自发沉淀出「踩坑清单」**——内部的插件仓库可以主动把这类条目扶上首页。

**需要标注的信号**：**`cursor/plugins` 仓库没有 LICENSE 文件**，GitHub API 返回 license 为 `null`。对一个要当规范用的仓库，这是该修的缺憾——第三方贡献的插件代码没有明确授权条款。另外 `open issue` 768，仓库 12-07 仍在 push。

## 下一步

- 看同期其他深读 → [回到本周周报](./index.md)
- 想看另一种契约化路径 → [awesome-design-md 深读：把设计上下文写成文件](./awesome-design-md.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
